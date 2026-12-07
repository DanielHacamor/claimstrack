<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ClaimStatusHistory extends Model
{
    use HasFactory;
    protected $fillable = ['claim_id','from_status','to_status','changed_by','note'];
    public function claim() { return $this->belongsTo(Claim::class); }
    public function changer() { return $this->belongsTo(User::class, 'changed_by'); }
    //
}
