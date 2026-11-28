<?php

namespace App\Services;

use App\Models\Report;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class DocumentProcessingService
{
    private const SECTION_KEYWORDS = [
        'background' => ['latar belakang', 'pendahuluan', 'background'],
        'problems' => ['rumusan masalah', 'identifikasi masalah', 'permasalahan', 'problem'],
        'objectives' => ['tujuan', 'sasaran', 'objectives'],
        'programs' => ['program kerja', 'rencana kegiatan', 'programs'],
        'implementation' => ['pelaksanaan', 'metode pelaksanaan', 'implementasi', 'implementation'],
        'results' => ['hasil', 'capaian', 'luaran', 'results'],
        'impact' => ['dampak', 'manfaat', 'impact'],
        'conclusion' => ['kesimpulan', 'penutup', 'saran', 'conclusion'],
    ];

    public function process(Report $report): Report
    {
        $report->update([
            'processing_status' => Report::PROC_PROCESSING,
            'processing_error' => null,
        ]);

        try {
            $pageCount = null;
            $sourceType = 'text';

            if ($report->report_file) {
                if (!Storage::disk('local')->exists($report->report_file)) {
                    throw new \RuntimeException('File laporan tidak ditemukan di penyimpanan.');
                }

                $fullPath = Storage::disk('local')->path($report->report_file);
                $mime = $this->detectMime($fullPath);

                if ($mime === 'application/pdf') {
                    $sourceType = 'pdf';
                    [$text, $pageCount] = $this->extractFromPdf($fullPath);
                } elseif (
                    $mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                    || ($mime === 'application/zip' && $this->isDocxArchive($fullPath))
                ) {
                    $sourceType = 'docx';
                    $text = $this->extractFromDocx($fullPath);
                } else {
                    throw new \RuntimeException("Format dokumen tidak didukung untuk ekstraksi ({$mime}).");
                }

                if ($text === '' && $report->content) {
                    $text = trim($report->content);
                }
            } elseif ($report->content) {
                $text = trim($report->content);
            } else {
                throw new \RuntimeException('Laporan belum memiliki file dokumen maupun isi teks.');
            }

            if ($text === '') {
                throw new \RuntimeException('Tidak ada teks yang dapat diekstrak dari dokumen.');
            }

            $metadata = $this->extractMetadata($text, $sourceType, $pageCount);

            $report->update([
                'processing_status' => Report::PROC_COMPLETED,
                'extracted_text' => $text,
                'extracted_metadata' => $metadata,
                'processing_error' => null,
            ]);
        } catch (\Throwable $e) {
            $report->update([
                'processing_status' => Report::PROC_FAILED,
                'processing_error' => $e->getMessage(),
            ]);
        }

        return $report->fresh(['group.village', 'categories']);
    }

    private function detectMime(string $fullPath): string
    {
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($fullPath);

        return is_string($mime) ? $mime : 'application/octet-stream';
    }

    private function isDocxArchive(string $fullPath): bool
    {
        $zip = new \ZipArchive();
        if ($zip->open($fullPath) !== true) {
            return false;
        }
        $hasDocXml = $zip->locateName('word/document.xml') !== false;
        $zip->close();

        return $hasDocXml;
    }

    private function extractFromPdf(string $fullPath): array
    {
        $process = new Process(['pdftotext', '-enc', 'UTF-8', $fullPath, '-']);
        $process->setTimeout(30);
        $process->run();

        if (!$process->isSuccessful()) {
            throw new \RuntimeException('Gagal mengekstrak teks PDF: ' . trim($process->getErrorOutput()));
        }

        $text = trim($process->getOutput());
        $pageCount = null;

        $infoProcess = new Process(['pdfinfo', $fullPath]);
        $infoProcess->setTimeout(15);
        $infoProcess->run();
        if ($infoProcess->isSuccessful() && preg_match('/Pages:\s+(\d+)/i', $infoProcess->getOutput(), $matches)) {
            $pageCount = (int) $matches[1];
        }

        return [$text, $pageCount];
    }

    private function extractFromDocx(string $fullPath): string
    {
        $zip = new \ZipArchive();
        if ($zip->open($fullPath) !== true) {
            throw new \RuntimeException('Gagal membuka berkas DOCX.');
        }

        $xmlContent = $zip->getFromName('word/document.xml');
        $zip->close();

        if ($xmlContent === false) {
            throw new \RuntimeException('Berkas DOCX tidak memiliki word/document.xml.');
        }

        $dom = new \DOMDocument();
        $prevUseErrors = libxml_use_internal_errors(true);
        $loaded = $dom->loadXML($xmlContent);
        libxml_clear_errors();
        libxml_use_internal_errors($prevUseErrors);

        if (!$loaded) {
            throw new \RuntimeException('Gagal mem-parsing XML dokumen DOCX.');
        }

        $paragraphs = [];
        foreach ($dom->getElementsByTagName('p') as $pNode) {
            $line = trim($pNode->textContent);
            if ($line !== '') {
                $paragraphs[] = $line;
            }
        }

        return implode("\n\n", $paragraphs);
    }

    private function extractMetadata(string $text, string $sourceType, ?int $pageCount): array
    {
        $lower = mb_strtolower($text);
        $detectedSections = [];

        foreach (self::SECTION_KEYWORDS as $section => $keywords) {
            foreach ($keywords as $keyword) {
                if (str_contains($lower, $keyword)) {
                    $detectedSections[] = $section;
                    break;
                }
            }
        }

        $words = preg_split('/\s+/u', trim($text), -1, PREG_SPLIT_NO_EMPTY);

        return [
            'source_type' => $sourceType,
            'page_count' => $pageCount,
            'word_count' => is_array($words) ? count($words) : 0,
            'char_count' => mb_strlen($text),
            'detected_sections' => $detectedSections,
            'processed_at' => now()->toIso8601String(),
        ];
    }
}
