<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Claim extends Model
{
    use HasFactory;
    protected static function booted(): void
    {
        static::creating(function (Claim $claim) {
            if (!$claim->claim_number) {
                $year = now()->year;
                $sequence = static::whereYear('created_at', $year)->count() + 1;
                $claim->claim_number = sprintf('CLM-%d-%05d', $year, $sequence);
            }
        });
    }
    protected $fillable = ['claim_number','policy_id','customer_id','incident_date','description','claim_amount','status','officer_id'];
    protected function casts(): array { return ['incident_date'=>'date','claim_amount'=>'decimal:2']; }
    public function policy() { return $this->belongsTo(Policy::class); }
    public function customer() { return $this->belongsTo(User::class, 'customer_id'); }
    public function officer() { return $this->belongsTo(User::class, 'officer_id'); }
    public function documents() { return $this->hasMany(Document::class); }
    public function statusHistory() { return $this->hasMany(ClaimStatusHistory::class)->orderBy('created_at'); }
    //
}
