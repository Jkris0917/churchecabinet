<?php

namespace App\Http\Controllers;

use App\Models\File;
use App\Http\Requests\StoreFileRequest;
use App\Http\Requests\UpdateFileRequest;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class FileController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $files = File::whereNull('parent_id')
            ->orderByRaw("type = 'folder' DESC")
            ->orderBy('name')
            ->get();

        return Inertia::render('File/FileIndex', [
            'files'    => $files,
            'folderId' => null,
        ]);
    }
    public function folder(File $file)
    {
        $files = File::where('parent_id', $file->id)
            ->orderByRaw("type = 'folder' DESC")
            ->orderBy('name')
            ->get();

        $breadcrumbs = $this->getBreadcrumbs($file);

        return Inertia::render('File/FileIndex', [
            'files'       => $files,
            'folderId'    => $file->id,
            'folderName'  => $file->name,
            'breadcrumbs' => $breadcrumbs,
        ]);
    }
    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreFileRequest $request)
    {
        if ($request->type === 'folder') {
            File::create([
                'name'      => $request->name,
                'type'      => 'folder',
                'parent_id' => $request->parent_id,
                'size'      => 0,
            ]);
        } else {
            $uploaded  = $request->file('file');
            $path      = $uploaded->store('files', 'public');

            File::create([
                'name'      => $request->name,
                'file_name' => $uploaded->getClientOriginalName(),
                'file_path' => $path,
                'mime_type' => $uploaded->getMimeType(),
                'size'      => $uploaded->getSize(),
                'type'      => 'file',
                'parent_id' => $request->parent_id,
            ]);
        }

        return back();
    }

    /**
     * Display the specified resource.
     */
    public function show(File $file)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(File $file)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateFileRequest $request, File $file)
    {
        $file->update(['name' => $request->name]);
        return back();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(File $file)
    {
        $this->deleteRecursively($file);
        $file->delete(); // DB cascade handles child rows
        return back();
    }

    private function deleteRecursively(File $file): void
    {
        if ($file->isFolder()) {
            // Load all children and recurse
            foreach ($file->children as $child) {
                $this->deleteRecursively($child);
            }
        } else {
            // Delete the actual file from disk
            if ($file->file_path) {
                Storage::disk('public')->delete($file->file_path);
            }
        }
    }

    private function getBreadcrumbs(File $file): array
    {
        $breadcrumbs = [];
        $current = $file;

        while ($current) {
            array_unshift($breadcrumbs, [
                'id'   => $current->id,
                'name' => $current->name,
            ]);
            $current = $current->parent;
        }

        return $breadcrumbs;
    }
}
