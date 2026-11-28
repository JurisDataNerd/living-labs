<?php

namespace App\Services;

use App\Models\Presentation;
use App\Models\Report;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PresentationService
{
    public function __construct(private readonly AIService $aiService)
    {
    }

    public function generateFromReport(Report $report, ?string $customTitle = null): Presentation
    {
        $generated = $this->aiService->generatePresentationFromReport($report);
        if ($customTitle && trim($customTitle) !== '') {
            $generated['title'] = trim($customTitle);
        }

        return Presentation::create([
            'group_id' => $report->group_id,
            'report_id' => $report->id,
            'title' => $generated['title'],
            'presentation_data' => $generated,
            'status' => Presentation::STATUS_DRAFT,
        ])->load(['group.village', 'report:id,title,slug']);
    }

    public function createManual(array $data, ?UploadedFile $pptxFile = null, ?UploadedFile $pdfFile = null): Presentation
    {
        $pptxPath = $this->storePresentationFile($pptxFile, 'pptx');
        $pdfPath = $this->storePresentationFile($pdfFile, 'pdf');

        return Presentation::create([
            'group_id' => $data['group_id'],
            'report_id' => $data['report_id'] ?? null,
            'title' => $data['title'],
            'presentation_data' => $data['presentation_data'] ?? ['title' => $data['title'], 'summary' => '', 'warnings' => [], 'slides' => []],
            'pptx_path' => $pptxPath,
            'pdf_path' => $pdfPath,
            'status' => $data['status'] ?? Presentation::STATUS_DRAFT,
        ])->load(['group.village', 'report:id,title,slug']);
    }

    public function update(Presentation $presentation, array $data): Presentation
    {
        $payload = [
            'title' => $data['title'] ?? $presentation->title,
            'status' => $data['status'] ?? $presentation->status,
        ];

        if (isset($data['presentation_data']) && is_array($data['presentation_data'])) {
            $payload['presentation_data'] = $data['presentation_data'];
        }

        $presentation->update($payload);

        return $presentation->fresh(['group.village', 'report:id,title,slug']);
    }

    public function saveExportedFiles(Presentation $presentation, ?UploadedFile $pptxFile = null, ?UploadedFile $pdfFile = null): Presentation
    {
        $updates = [];

        if ($pptxFile) {
            $newPath = $this->storePresentationFile($pptxFile, 'pptx');
            if ($presentation->pptx_path) {
                Storage::disk('local')->delete($presentation->pptx_path);
            }
            $updates['pptx_path'] = $newPath;
        }

        if ($pdfFile) {
            $newPath = $this->storePresentationFile($pdfFile, 'pdf');
            if ($presentation->pdf_path) {
                Storage::disk('local')->delete($presentation->pdf_path);
            }
            $updates['pdf_path'] = $newPath;
        }

        if (!empty($updates)) {
            $presentation->update($updates);
        }

        return $presentation->fresh(['group.village', 'report:id,title,slug']);
    }

    public function delete(Presentation $presentation): void
    {
        if ($presentation->pptx_path) {
            Storage::disk('local')->delete($presentation->pptx_path);
        }
        if ($presentation->pdf_path) {
            Storage::disk('local')->delete($presentation->pdf_path);
        }
        $presentation->delete();
    }

    private function storePresentationFile(?UploadedFile $file, string $expectedType): ?string
    {
        if (!$file) {
            return null;
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file->getRealPath()) ?: '';

        if ($expectedType === 'pdf' && $mime !== 'application/pdf') {
            throw ValidationException::withMessages(['pdf_file' => ['File harus berupa PDF yang valid.']]);
        }

        if (
            $expectedType === 'pptx'
            && !in_array($mime, [
                'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                'application/zip',
            ], true)
        ) {
            throw ValidationException::withMessages(['pptx_file' => ['File harus berupa PPTX yang valid.']]);
        }

        return $file->storeAs("presentations/{$expectedType}", Str::uuid() . '.' . $expectedType, 'local');
    }
}
