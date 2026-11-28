<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentTask extends Model
{
    use HasFactory;

    public const STATUS_PLANNED = 'planned';
    public const STATUS_IN_PROGRESS = 'in_progress';
    public const STATUS_COMPLETED = 'completed';

    public const VERIFY_PENDING = 'pending';
    public const VERIFY_VERIFIED = 'verified';
    public const VERIFY_REJECTED = 'rejected';

    protected $fillable = [
        'user_id',
        'assigned_by',
        'campus_id',
        'group_id',
        'program_id',
        'is_mandate',
        'title',
        'plan_notes',
        'status',
        'due_date',
        'completed_at',
        'submission_report_path',
        'submission_photo_path',
        'submission_ppt_path',
        'submitted_at',
        'verification_status',
        'verified_by',
        'verified_at',
        'verification_notes',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'completed_at' => 'datetime',
            'submitted_at' => 'datetime',
            'verified_at' => 'datetime',
            'is_mandate' => 'boolean',
        ];
    }

    public function hasAllEvidence(): bool
    {
        return !empty($this->submission_report_path)
            && !empty($this->submission_photo_path)
            && !empty($this->submission_ppt_path);
    }

    public function verifiedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function assignedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class, 'campus_id');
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
