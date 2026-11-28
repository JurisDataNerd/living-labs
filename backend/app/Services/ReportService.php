<?php

namespace App\Services;

use App\Models\Report;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ReportService
{
    private const ALLOWED_MIME_TYPES = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    public function create(array $data, ?UploadedFile $file = null): Report
    {
        return DB::transaction(function () use ($data, $file) {
            $fileMeta = $this->storeDocument($file);
            $status = $data['publication_status'] ?? Report::STATUS_DRAFT;

            $report = Report::create([
                'group_id' => $data['group_id'],
                'title' => $data['title'],
                'slug' => $this->generateUniqueSlug($data['title']),
                'abstract' => $data['abstract'] ?? null,
                'report_file' => $fileMeta['path'],
                'report_mime_type' => $fileMeta['mime_type'],
                'content' => $data['content'] ?? null,
                'publication_status' => $status,
                'published_at' => $status === Report::STATUS_PUBLISHED ? now() : null,
            ]);

            if (isset($data['category_ids'])) {
                $report->categories()->sync($data['category_ids']);
            }

            return $report->load(['group.village', 'categories']);
        });
    }

    public function update(Report $report, array $data, ?UploadedFile $file = null): Report
    {
        return DB::transaction(function () use ($report, $data, $file) {
            $payload = [
                'group_id' => $data['group_id'] ?? $report->group_id,
                'title' => $data['title'] ?? $report->title,
                'abstract' => array_key_exists('abstract', $data) ? $data['abstract'] : $report->abstract,
                'content' => array_key_exists('content', $data) ? $data['content'] : $report->content,
            ];

            if (isset($data['title']) && $data['title'] !== $report->title) {
                $payload['slug'] = $this->generateUniqueSlug($data['title'], $report->id);
            }

            if (isset($data['publication_status'])) {
                $payload['publication_status'] = $data['publication_status'];
                if ($data['publication_status'] === Report::STATUS_PUBLISHED && !$report->published_at) {
                    $payload['published_at'] = now();
                } elseif ($data['publication_status'] !== Report::STATUS_PUBLISHED) {
                    $payload['published_at'] = null;
                }
            }

            if ($file) {
                $fileMeta = $this->storeDocument($file);
                if ($report->report_file) {
                    Storage::disk('local')->delete($report->report_file);
                }
                $payload['report_file'] = $fileMeta['path'];
                $payload['report_mime_type'] = $fileMeta['mime_type'];
            }

            $report->update($payload);

            if (array_key_exists('category_ids', $data)) {
                $report->categories()->sync($data['category_ids'] ?? []);
            }

            return $report->fresh(['group.village', 'categories']);
        });
    }

    public function setPublicationStatus(Report $report, string $status): Report
    {
        $report->update([
            'publication_status' => $status,
            'published_at' => $status === Report::STATUS_PUBLISHED ? ($report->published_at ?? now()) : null,
        ]);

        return $report->fresh(['group.village', 'categories']);
    }

    public function delete(Report $report): void
    {
        if ($report->report_file) {
            Storage::disk('local')->delete($report->report_file);
        }
        $report->delete();
    }

    private function storeDocument(?UploadedFile $file): array
    {
        if (!$file) {
            return ['path' => null, 'mime_type' => null];
        }

        $detectedMime = $this->detectRealMimeType($file);
        $isDocxZip = $detectedMime === 'application/zip' && $this->isDocxZip($file->getRealPath());

        if (!in_array($detectedMime, self::ALLOWED_MIME_TYPES, true) && !$isDocxZip) {
            throw ValidationException::withMessages([
                'report_file' => ['File laporan harus berupa PDF atau DOCX yang valid.'],
            ]);
        }

        if ($isDocxZip) {
            $detectedMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        }

        $extension = $detectedMime === 'application/pdf' ? 'pdf' : 'docx';
        $filename = Str::uuid() . '.' . $extension;
        $path = $file->storeAs('reports', $filename, 'local');

        return [
            'path' => $path,
            'mime_type' => $detectedMime,
        ];
    }

    private function isDocxZip(string $path): bool
    {
        $zip = new \ZipArchive();
        if ($zip->open($path) !== true) {
            return false;
        }
        $hasDocXml = $zip->locateName('word/document.xml') !== false;
        $zip->close();

        return $hasDocXml;
    }

    private function detectRealMimeType(UploadedFile $file): string
    {
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file->getRealPath());

        return is_string($mime) ? $mime : ($file->getMimeType() ?? 'application/octet-stream');
    }

    private function generateUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'laporan-kkn';
        $slug = $base;
        $counter = 1;

        while (
            Report::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $counter++;
        }

        return $slug;
    }
}
