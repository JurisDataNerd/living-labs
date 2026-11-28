<?php

namespace App\Services;

use App\Models\Media;
use App\Models\Report;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class AIService
{
    public const ALLOWED_SLIDE_TYPES = [
        'cover',
        'background',
        'objectives',
        'problem',
        'program_overview',
        'timeline',
        'activity',
        'results',
        'impact',
        'statistics',
        'conclusion',
        'closing',
    ];

    public function generatePresentationFromReport(Report $report): array
    {
        $report->loadMissing(['group.village', 'group.programs', 'categories']);
        $sourceText = trim((string) ($report->extracted_text ?: $report->content ?: $report->abstract ?: ''));

        if ($sourceText === '') {
            throw new \RuntimeException('Laporan belum memiliki teks hasil ekstraksi atau konten untuk dianalisis.');
        }

        $groupMedia = Media::where('group_id', $report->group_id)
            ->where('file_type', Media::TYPE_IMAGE)
            ->with('program:id,title')
            ->get();

        $provider = config('ai.provider', 'extractive');
        $apiKey = (string) config('ai.api_key', '');

        if ($provider !== 'extractive' && $apiKey !== '') {
            $structured = $this->callExternalAIWithRetry($report, $sourceText, $groupMedia);
        } else {
            $structured = $this->analyzeLocally($report, $sourceText, $groupMedia);
        }

        return $this->validateAndNormalize($structured, $groupMedia->pluck('id')->all());
    }

    private function callExternalAIWithRetry(Report $report, string $sourceText, $groupMedia): array
    {
        $prompt = $this->buildPrompt($report, $sourceText, $groupMedia);
        $lastError = null;

        for ($attempt = 1; $attempt <= 2; $attempt++) {
            try {
                $rawJson = $this->requestProvider($prompt);
                $decoded = json_decode($rawJson, true);
                if (!is_array($decoded)) {
                    throw new \RuntimeException('Respons AI bukan JSON yang valid.');
                }

                return $this->validateAndNormalize($decoded, $groupMedia->pluck('id')->all());
            } catch (\Throwable $e) {
                $lastError = $e;
            }
        }

        throw new \RuntimeException('Gagal menghasilkan struktur presentasi valid dari AI: ' . ($lastError?->getMessage() ?? 'Unknown error'));
    }

    private function requestProvider(string $prompt): string
    {
        $provider = config('ai.provider');
        $apiKey = (string) config('ai.api_key');
        $baseUrl = rtrim((string) config('ai.base_url'), '/');
        $model = (string) config('ai.model');
        $timeout = (int) config('ai.timeout', 45);

        if ($provider === 'gemini') {
            $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";
            $response = Http::timeout($timeout)->post($endpoint, [
                'contents' => [['parts' => [['text' => $prompt]]]],
                'generationConfig' => ['responseMimeType' => 'application/json'],
            ]);
            $response->throw();

            return (string) data_get($response->json(), 'candidates.0.content.parts.0.text', '');
        }

        $response = Http::withToken($apiKey)
            ->timeout($timeout)
            ->post("{$baseUrl}/chat/completions", [
                'model' => $model,
                'response_format' => ['type' => 'json_object'],
                'messages' => [
                    ['role' => 'system', 'content' => 'Anda adalah asisten akademik dokumentasi KKN. Keluarkan HANYA JSON valid tanpa markdown. Jangan mengarang fakta, angka, tanggal, atau capaian yang tidak ada di sumber.'],
                    ['role' => 'user', 'content' => $prompt],
                ],
            ]);
        $response->throw();

        return (string) data_get($response->json(), 'choices.0.message.content', '');
    }

    private function buildPrompt(Report $report, string $sourceText, $groupMedia): string
    {
        $mediaList = $groupMedia->map(fn ($m) => [
            'id' => $m->id,
            'title' => $m->title,
            'description' => $m->description,
            'program' => $m->program?->title,
        ])->values()->toJson();

        $excerpt = Str::limit($sourceText, 12000, '');

        return <<<PROMPT
Analisis laporan KKN berikut dan hasilkan JSON terstruktur dengan skema:
{
  "title": "string",
  "summary": "string",
  "warnings": ["daftar bagian yang tidak ditemukan di sumber"],
  "slides": [
    {
      "type": "cover|background|objectives|problem|program_overview|timeline|activity|results|impact|statistics|conclusion|closing",
      "layout": "title-center|bullets|split-media|timeline|stats-grid",
      "title": "string",
      "subtitle": "string|null",
      "content": ["poin ringkas faktual dari sumber"],
      "media_ids": [integer],
      "source": [{"section": "string", "excerpt": "string"}]
    }
  ]
}

ATURAN KETAT:
1. DILARANG mengarang fakta, statistik, tanggal, atau capaian yang tidak ada di laporan.
2. Jika bagian tertentu (misal latar belakang, masalah, tujuan, hasil, dampak, kesimpulan) tidak ada, masukkan ke "warnings".
3. Gunakan hanya media_id yang relevan dari daftar media berikut: {$mediaList}

Judul Laporan: {$report->title}
Kelompok: {$report->group?->group_name}
Teks Laporan:
{$excerpt}
PROMPT;
    }

    private function analyzeLocally(Report $report, string $sourceText, $groupMedia): array
    {
        $sections = $this->extractSectionsFromText($sourceText);
        $warnings = [];
        $slides = [];

        $slides[] = [
            'id' => (string) Str::uuid(),
            'type' => 'cover',
            'layout' => 'title-center',
            'title' => $report->title,
            'subtitle' => trim(($report->group?->group_name ?? 'Kelompok KKN') . ($report->group?->village ? ' • ' . $report->group->village->village_name : '')),
            'content' => array_values(array_filter([
                $report->group?->academic_year ? "Tahun Akademik {$report->group->academic_year} ({$report->group->period})" : null,
                $report->group?->leader_name ? "Ketua Kelompok: {$report->group->leader_name}" : null,
            ])),
            'media_ids' => [],
            'source' => [['section' => 'Header Laporan', 'excerpt' => $report->title]],
        ];

        $sectionMap = [
            'background' => ['type' => 'background', 'title' => 'Latar Belakang', 'label' => 'Latar Belakang'],
            'problems' => ['type' => 'problem', 'title' => 'Rumusan Masalah', 'label' => 'Masalah'],
            'objectives' => ['type' => 'objectives', 'title' => 'Tujuan Kegiatan', 'label' => 'Tujuan'],
            'programs' => ['type' => 'program_overview', 'title' => 'Program Kerja', 'label' => 'Program Kerja'],
            'implementation' => ['type' => 'activity', 'title' => 'Pelaksanaan Kegiatan', 'label' => 'Pelaksanaan'],
            'results' => ['type' => 'results', 'title' => 'Hasil Kegiatan', 'label' => 'Hasil'],
            'impact' => ['type' => 'impact', 'title' => 'Dampak Program', 'label' => 'Dampak'],
            'conclusion' => ['type' => 'conclusion', 'title' => 'Kesimpulan', 'label' => 'Kesimpulan'],
        ];

        foreach ($sectionMap as $key => $meta) {
            if (!empty($sections[$key])) {
                $bullets = $this->toBullets($sections[$key]);
                $matchedMedia = $this->recommendMediaIds($meta['title'] . ' ' . $sections[$key], $groupMedia);
                $slides[] = [
                    'id' => (string) Str::uuid(),
                    'type' => $meta['type'],
                    'layout' => !empty($matchedMedia) ? 'split-media' : 'bullets',
                    'title' => $meta['title'],
                    'subtitle' => null,
                    'content' => $bullets,
                    'media_ids' => $matchedMedia,
                    'source' => [['section' => $meta['label'], 'excerpt' => Str::limit($sections[$key], 160)]],
                ];
            } else {
                $warnings[] = "Bagian '{$meta['label']}' tidak ditemukan secara eksplisit dalam teks laporan.";
            }
        }

        if (count($slides) === 1) {
            $fallbackBullets = $this->toBullets($sourceText);
            $slides[] = [
                'id' => (string) Str::uuid(),
                'type' => 'program_overview',
                'layout' => 'bullets',
                'title' => 'Ringkasan Isi Laporan',
                'subtitle' => null,
                'content' => $fallbackBullets,
                'media_ids' => $this->recommendMediaIds($report->title . ' ' . $sourceText, $groupMedia),
                'source' => [['section' => 'Teks Laporan', 'excerpt' => Str::limit($sourceText, 160)]],
            ];
        }

        $slides[] = [
            'id' => (string) Str::uuid(),
            'type' => 'closing',
            'layout' => 'title-center',
            'title' => 'Terima Kasih',
            'subtitle' => $report->group?->group_name ?? 'Tim KKN',
            'content' => ['Dokumentasi resmi diseminasi KKN'],
            'media_ids' => [],
            'source' => [],
        ];

        return [
            'title' => $report->title,
            'summary' => $report->abstract ?: Str::limit(preg_replace('/\s+/', ' ', $sourceText), 240),
            'warnings' => $warnings,
            'slides' => $slides,
        ];
    }

    private function extractSectionsFromText(string $text): array
    {
        $patterns = [
            'background' => '(?:latar belakang|pendahuluan|background)',
            'problems' => '(?:rumusan masalah|identifikasi masalah|permasalahan|problem)',
            'objectives' => '(?:tujuan|sasaran|objectives)',
            'programs' => '(?:program kerja|rencana kegiatan|programs)',
            'implementation' => '(?:pelaksanaan|metode pelaksanaan|implementasi|implementation)',
            'results' => '(?:hasil|capaian|luaran|results)',
            'impact' => '(?:dampak|manfaat|impact)',
            'conclusion' => '(?:kesimpulan|penutup|saran|conclusion)',
        ];

        $lines = preg_split('/\r\n|\r|\n/', $text) ?: [];
        $result = [];
        $currentKey = null;

        foreach ($lines as $rawLine) {
            $line = trim($rawLine);
            if ($line === '') {
                continue;
            }

            $matchedHeading = false;
            foreach ($patterns as $key => $regex) {
                if (preg_match('/^(?:bab\s+[ivx0-9]+\s*[:.-]?\s*)?' . $regex . '\b\s*[:.-]?\s*(.*)$/iu', $line, $m)) {
                    $currentKey = $key;
                    $matchedHeading = true;
                    $rest = trim($m[1] ?? '');
                    if ($rest !== '') {
                        $result[$currentKey] = trim(($result[$currentKey] ?? '') . "\n" . $rest);
                    }
                    break;
                }
            }

            if (!$matchedHeading && $currentKey !== null) {
                $result[$currentKey] = trim(($result[$currentKey] ?? '') . "\n" . $line);
            }
        }

        return $result;
    }

    private function toBullets(string $text): array
    {
        $sentences = preg_split('/(?<=[.!?])\s+|\n+/', trim($text)) ?: [];
        $bullets = [];
        foreach ($sentences as $sentence) {
            $clean = trim(strip_tags($sentence));
            if ($clean !== '') {
                $bullets[] = Str::limit($clean, 220);
            }
            if (count($bullets) >= 5) {
                break;
            }
        }

        return $bullets;
    }

    private function recommendMediaIds(string $contextText, $groupMedia): array
    {
        if ($groupMedia->isEmpty()) {
            return [];
        }

        $contextWords = array_unique(array_filter(
            preg_split('/\W+/u', mb_strtolower($contextText)) ?: [],
            fn ($w) => mb_strlen($w) >= 4
        ));

        $scored = [];
        foreach ($groupMedia as $media) {
            $haystack = mb_strtolower(trim(($media->title ?? '') . ' ' . ($media->description ?? '') . ' ' . ($media->program?->title ?? '')));
            $score = 0;
            foreach ($contextWords as $word) {
                if (str_contains($haystack, $word)) {
                    $score++;
                }
            }
            if ($score > 0) {
                $scored[] = ['id' => $media->id, 'score' => $score];
            }
        }

        usort($scored, fn ($a, $b) => $b['score'] <=> $a['score']);

        return array_slice(array_column($scored, 'id'), 0, 2);
    }

    public function validateAndNormalize(array $payload, array $allowedMediaIds): array
    {
        if (empty($payload['title']) || !is_string($payload['title'])) {
            throw new \RuntimeException('Output AI tidak memiliki judul presentasi yang valid.');
        }

        if (empty($payload['slides']) || !is_array($payload['slides'])) {
            throw new \RuntimeException('Output AI tidak memiliki daftar slide yang valid.');
        }

        $normalizedSlides = [];
        foreach ($payload['slides'] as $index => $slide) {
            if (!is_array($slide)) {
                continue;
            }

            $type = in_array($slide['type'] ?? '', self::ALLOWED_SLIDE_TYPES, true)
                ? $slide['type']
                : 'activity';

            $content = [];
            if (isset($slide['content']) && is_array($slide['content'])) {
                foreach ($slide['content'] as $item) {
                    if (is_string($item) && trim($item) !== '') {
                        $content[] = trim(strip_tags($item));
                    }
                }
            }

            $mediaIds = [];
            if (isset($slide['media_ids']) && is_array($slide['media_ids'])) {
                foreach ($slide['media_ids'] as $mid) {
                    $intId = (int) $mid;
                    if (in_array($intId, $allowedMediaIds, true)) {
                        $mediaIds[] = $intId;
                    }
                }
            }

            $normalizedSlides[] = [
                'id' => is_string($slide['id'] ?? null) && $slide['id'] !== '' ? $slide['id'] : 'slide-' . ($index + 1),
                'type' => $type,
                'layout' => is_string($slide['layout'] ?? null) ? $slide['layout'] : (!empty($mediaIds) ? 'split-media' : 'bullets'),
                'title' => trim(strip_tags((string) ($slide['title'] ?? 'Slide ' . ($index + 1)))),
                'subtitle' => isset($slide['subtitle']) && is_string($slide['subtitle']) ? trim(strip_tags($slide['subtitle'])) : null,
                'content' => $content,
                'media_ids' => array_values(array_unique($mediaIds)),
                'source' => is_array($slide['source'] ?? null) ? $slide['source'] : [],
            ];
        }

        if (empty($normalizedSlides)) {
            throw new \RuntimeException('Tidak ada slide valid yang dihasilkan.');
        }

        return [
            'title' => trim(strip_tags($payload['title'])),
            'summary' => isset($payload['summary']) && is_string($payload['summary']) ? trim(strip_tags($payload['summary'])) : '',
            'warnings' => isset($payload['warnings']) && is_array($payload['warnings'])
                ? array_values(array_map(fn ($w) => trim(strip_tags((string) $w)), $payload['warnings']))
                : [],
            'slides' => $normalizedSlides,
        ];
    }
}
