<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Document extends Model
{
    use HasFactory;
    protected $fillable = ['claim_id','uploaded_by','original_name','file_path','mime_type','size'];
    public function claim() { return $this->belongsTo(Claim::class); }
    public function uploader() { return $this->belongsTo(User::class, 'uploaded_by'); }
    //
}
