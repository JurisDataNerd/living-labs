<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Program extends Model
{
    use HasFactory;

    protected $fillable = [
        'group_id',
        'title',
        'description',
        'objectives',
        'implementation_date',
        'results',
        'impact',
    ];

    protected function casts(): array
    {
        return [
            'implementation_date' => 'date',
        ];
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(KknGroup::class, 'group_id');
    }

    public function media(): HasMany
    {
        return $this->hasMany(Media::class, 'program_id');
    }
}
