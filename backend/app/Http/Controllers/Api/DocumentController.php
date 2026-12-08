<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Claim;
use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Gate;
use App\Services\ClaimActivityNotifier;

class DocumentController extends Controller
{
    public function index(Request $request, Claim $claim)
    {
        Gate::authorize('view', $claim);
        return response()->json(['success'=>true,'data'=>$claim->documents()->orderByDesc('id')->get(),'message'=>'Documents retrieved']);
    }

    public function store(Request $request, Claim $claim, ClaimActivityNotifier $notifier)
    {
        Gate::authorize('view', $claim);
        $request->validate(['file'=>'required|file|mimes:jpg,jpeg,png,pdf|max:5120']);
        $uploaded=$request->file('file');
        $path=$uploaded->store('claims/'.$claim->id,'private');
        $document=Document::create([
            'claim_id'=>$claim->id,'uploaded_by'=>$request->user()->id,'original_name'=>$uploaded->getClientOriginalName(),
            'file_path'=>$path,'mime_type'=>$uploaded->getMimeType(),'size'=>$uploaded->getSize()
        ]);
        $notifier->notify(
            $claim,
            'Claim document uploaded',
            "A supporting document ({$document->original_name}) was uploaded.",
            $request->user()
        );
        return response()->json(['success'=>true,'data'=>$document,'message'=>'Document uploaded'],201);
    }

    public function download(Request $request, Document $document)
    {
        Gate::authorize('view', $document->claim);
        return Storage::disk('private')->download($document->file_path,$document->original_name);
    }
}
