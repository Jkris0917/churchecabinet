<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    use HasFactory;

    protected $fillable = [
        'fname',
        'mname',
        'lname',
        'suffix',
        'bday',
        'age',
        'gender',
        'location',
        'mother',
        'father',
        'status_id',
        'joined',
    ];

    /**
     * A member belongs to a status.
     */
    public function status()
    {
        return $this->belongsTo(Status::class);
    }
}
