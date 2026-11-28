<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Presentation extends Model
{
    use HasFactory;

    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISHED = 'published';

    protected $fillable = [
        'group_id',
        'report_id',
        'title',
        'presentation_data',
        'pptx_path',
        'pdf_path',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'presentation_data' => 'array',
        ];
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(KknGroup::class, 'group_id');
    }

    public function report(): BelongsTo
    {
        return $this->belongsTo(Report::class, 'report_id');
    }
}
