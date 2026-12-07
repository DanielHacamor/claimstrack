<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Policy extends Model
{
    use HasFactory;
    protected $fillable = ['policy_number','customer_id','type','coverage_amount','premium','start_date','end_date','status'];
    protected function casts(): array { return ['coverage_amount'=>'decimal:2','premium'=>'decimal:2','start_date'=>'date','end_date'=>'date']; }
    public function customer() { return $this->belongsTo(User::class, 'customer_id'); }
    public function claims() { return $this->hasMany(Claim::class); }
    //
}
