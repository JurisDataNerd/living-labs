<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Report extends Model
{
    use HasFactory;

    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISHED = 'published';
    public const STATUS_ARCHIVED = 'archived';

    public const PROC_IDLE = 'idle';
    public const PROC_PENDING = 'pending';
    public const PROC_PROCESSING = 'processing';
    public const PROC_COMPLETED = 'completed';
    public const PROC_FAILED = 'failed';

    protected $fillable = [
        'group_id',
        'title',
        'slug',
        'abstract',
        'report_file',
        'report_mime_type',
        'content',
        'publication_status',
        'published_at',
        'processing_status',
        'extracted_text',
        'extracted_metadata',
        'processing_error',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'extracted_metadata' => 'array',
        ];
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(KknGroup::class, 'group_id');
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'category_report');
    }

    public function presentations(): HasMany
    {
        return $this->hasMany(Presentation::class, 'report_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('publication_status', self::STATUS_PUBLISHED);
    }
}
