<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    protected $fillable = [
        'member_id',
        'type',
        'child_name',
        'born_at',
        'born_on',
        'father',
        'mother',
        'held_at',
        'congregation',
        'day',
        'month',
        'year',
        'witnesses',
        'officiant_name',
        'officiant_title',
    ];

    protected $casts = [
        'witnesses' => 'array',
    ];

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }
}
