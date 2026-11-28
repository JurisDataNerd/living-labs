<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KknGroup extends Model
{
    use HasFactory;

    protected $table = 'kkn_groups';

    protected $fillable = [
        'group_name',
        'academic_year',
        'period',
        'village_id',
        'campus_id',
        'description',
        'leader_name',
        'status',
    ];

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class, 'campus_id');
    }

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class, 'village_id');
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class, 'group_id');
    }

    public function programs(): HasMany
    {
        return $this->hasMany(Program::class, 'group_id');
    }

    public function media(): HasMany
    {
        return $this->hasMany(Media::class, 'group_id');
    }

    public function presentations(): HasMany
    {
        return $this->hasMany(Presentation::class, 'group_id');
    }
}
