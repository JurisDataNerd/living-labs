<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Media extends Model
{
    use HasFactory;

    public const TYPE_IMAGE = 'image';
    public const TYPE_VIDEO = 'video';
    public const TYPE_VIDEO_URL = 'video_url';

    protected $table = 'media';

    protected $fillable = [
        'group_id',
        'program_id',
        'file_path',
        'thumbnail_path',
        'file_type',
        'mime_type',
        'file_size',
        'title',
        'description',
        'taken_at',
        'metadata',
    ];

    protected function casts(): array
    {
        return [
            'taken_at' => 'datetime',
            'metadata' => 'array',
            'file_size' => 'integer',
        ];
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(KknGroup::class, 'group_id');
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class, 'program_id');
    }
}
