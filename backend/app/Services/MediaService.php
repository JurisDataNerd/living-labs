<?php

namespace App\Services;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class MediaService
{
    private const IMAGE_MIMES = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    private const VIDEO_MIMES = [
        'video/mp4' => 'mp4',
        'video/webm' => 'webm',
    ];

    public function uploadFiles(array $files, array $attributes): array
    {
        $created = [];

        foreach ($files as $index => $file) {
            $mime = $this->detectRealMimeType($file);

            if (isset(self::IMAGE_MIMES[$mime])) {
                $ext = self::IMAGE_MIMES[$mime];
                $fileType = Media::TYPE_IMAGE;
                $folder = 'media/images';
            } elseif (isset(self::VIDEO_MIMES[$mime])) {
                $ext = self::VIDEO_MIMES[$mime];
                $fileType = Media::TYPE_VIDEO;
                $folder = 'media/videos';
            } else {
                throw ValidationException::withMessages([
                    'files' => ['Format file tidak didukung. Gunakan JPG, PNG, WEBP, MP4, atau WEBM.'],
                ]);
            }

            $filename = Str::uuid() . '.' . $ext;
            $path = $file->storeAs($folder, $filename, 'local');
            $thumbnailPath = $fileType === Media::TYPE_IMAGE
                ? $this->generateImageThumbnail($path, $mime)
                : null;

            $baseTitle = $attributes['title'] ?? pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
            $title = count($files) > 1 ? "{$baseTitle} (" . ($index + 1) . ')' : $baseTitle;

            $created[] = Media::create([
                'group_id' => $attributes['group_id'],
                'program_id' => $attributes['program_id'] ?? null,
                'file_path' => $path,
                'thumbnail_path' => $thumbnailPath,
                'file_type' => $fileType,
                'mime_type' => $mime,
                'file_size' => $file->getSize(),
                'title' => $title,
                'description' => $attributes['description'] ?? null,
                'taken_at' => $attributes['taken_at'] ?? null,
                'metadata' => [
                    'original_name' => $file->getClientOriginalName(),
                ],
            ])->load(['group', 'program']);
        }

        return $created;
    }

    public function createVideoUrl(array $attributes): Media
    {
        return Media::create([
            'group_id' => $attributes['group_id'],
            'program_id' => $attributes['program_id'] ?? null,
            'file_path' => $attributes['video_url'],
            'thumbnail_path' => null,
            'file_type' => Media::TYPE_VIDEO_URL,
            'mime_type' => 'text/url',
            'file_size' => null,
            'title' => $attributes['title'],
            'description' => $attributes['description'] ?? null,
            'taken_at' => $attributes['taken_at'] ?? null,
            'metadata' => [
                'source_url' => $attributes['video_url'],
            ],
        ])->load(['group', 'program']);
    }

    public function delete(Media $media): void
    {
        if ($media->file_type !== Media::TYPE_VIDEO_URL && $media->file_path) {
            Storage::disk('local')->delete($media->file_path);
        }
        if ($media->thumbnail_path) {
            Storage::disk('local')->delete($media->thumbnail_path);
        }
        $media->delete();
    }

    private function detectRealMimeType(UploadedFile $file): string
    {
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file->getRealPath());

        return is_string($mime) ? $mime : ($file->getMimeType() ?? 'application/octet-stream');
    }

    private function generateImageThumbnail(string $storagePath, string $mime): ?string
    {
        if (!function_exists('imagecreatetruecolor')) {
            return null;
        }

        $fullPath = Storage::disk('local')->path($storagePath);
        $source = match ($mime) {
            'image/jpeg' => @imagecreatefromjpeg($fullPath),
            'image/png' => @imagecreatefrompng($fullPath),
            'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($fullPath) : false,
            default => false,
        };

        if (!$source) {
            return null;
        }

        $origW = imagesx($source);
        $origH = imagesy($source);
        if ($origW <= 0 || $origH <= 0) {
            imagedestroy($source);
            return null;
        }

        $maxDim = 480;
        $scale = min($maxDim / $origW, $maxDim / $origH, 1.0);
        $thumbW = max(1, (int) round($origW * $scale));
        $thumbH = max(1, (int) round($origH * $scale));

        $thumb = imagecreatetruecolor($thumbW, $thumbH);
        imagecopyresampled($thumb, $source, 0, 0, 0, 0, $thumbW, $thumbH, $origW, $origH);

        $thumbRelative = 'media/thumbnails/' . pathinfo($storagePath, PATHINFO_FILENAME) . '.jpg';
        $thumbFull = Storage::disk('local')->path($thumbRelative);
        $thumbDir = dirname($thumbFull);
        if (!is_dir($thumbDir)) {
            mkdir($thumbDir, 0755, true);
        }

        imagejpeg($thumb, $thumbFull, 82);
        imagedestroy($source);
        imagedestroy($thumb);

        return $thumbRelative;
    }
}
