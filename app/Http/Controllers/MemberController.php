<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Models\Member;
use App\Http\Requests\StoreMemberRequest;
use App\Http\Requests\UpdateMemberRequest;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MemberController extends Controller
{
    public function index(Request $request)
    {
        $members = Member::with('status')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('fname', 'like', "%{$search}%")
                        ->orWhere('lname', 'like', "%{$search}%");
                });
            })
            ->when($request->gender,      fn($q, $v) => $q->where('gender', $v))
            ->when($request->age_min,     fn($q, $v) => $q->where('age', '>=', (int) $v))
            ->when($request->age_max,     fn($q, $v) => $q->where('age', '<=', (int) $v))
            ->when($request->status_id,   fn($q, $v) => $q->where('status_id', $v))
            ->when($request->joined_from, fn($q, $v) => $q->whereDate('joined', '>=', $v))
            ->when($request->joined_to,   fn($q, $v) => $q->whereDate('joined', '<=', $v))
            ->latest()
            ->paginate(10);

        return response()->json($members);
    }

    public function create() {}

    public function store(StoreMemberRequest $request)
    {
        $data = $request->validated();
        $data['age'] = Carbon::parse($data['bday'])->age;
        Member::create($data);
        return response()->json(['message' => 'Member created successfully'], 201);
    }

    public function show(Member $member) {}

    public function edit(Member $member) {}

    public function update(UpdateMemberRequest $request, Member $member)
    {
        $data = $request->validated();
        $data['age'] = Carbon::parse($data['bday'])->age;
        $member->update($data);
        return response()->json(['message' => 'Member updated successfully']);
    }

    public function destroy(Member $member)
    {
        $member->delete();
        return response()->json(['message' => 'Member deleted successfully']);
    }

    public function printDedication(Member $member)
    {
        $certificate = Certificate::where('member_id', $member->id)
            ->where('type', 'dedication')
            ->first();

        return Inertia::render('Member/MemberPrintDedication', [
            'member'           => $member->load('status'),
            'savedCertificate' => $certificate,
        ]);
    }

    public function printBaptismal(Member $member)
    {
        $certificate = Certificate::where('member_id', $member->id)
            ->where('type', 'baptismal')
            ->first();

        return Inertia::render('Member/MemberPrintBaptismal', [
            'member'           => $member->load('status'),
            'savedCertificate' => $certificate,
        ]);
    }
    public function checkDuplicate(Request $request)
    {
        $baseQuery = function () use ($request) {
            return Member::whereRaw('LOWER(fname) = ?', [strtolower($request->fname)])
                ->whereRaw('LOWER(lname) = ?', [strtolower($request->lname)])
                ->when(
                    $request->filled('mname'),
                    fn($q) => $q->whereRaw('LOWER(mname) = ?', [strtolower($request->mname)]),
                    fn($q) => $q->whereNull('mname')
                )
                ->when(
                    $request->filled('exclude_id'),
                    fn($q) => $q->where('id', '!=', $request->exclude_id)
                );
        };

        $inDedication = (clone $baseQuery())
            ->whereHas('status', fn($q) => $q->where('name', 'Dedication'))
            ->exists();

        $inBaptismal = (clone $baseQuery())
            ->whereHas('status', fn($q) => $q->where('name', 'Baptismal'))
            ->exists();

        $currentStatus = $request->input('status_name'); // sent from frontend

        // ── Exists in both → always block ─────────────────────────────────────
        if ($inDedication && $inBaptismal) {
            return response()->json([
                'duplicate' => true,
                'reason'    => 'both',
            ]);
        }

        // ── Same status already exists → block ────────────────────────────────
        if ($inBaptismal && $currentStatus === 'Baptismal') {
            return response()->json([
                'duplicate' => true,
                'reason'    => 'baptism',
            ]);
        }

        if ($inDedication && $currentStatus === 'Dedication') {
            return response()->json([
                'duplicate' => true,
                'reason'    => 'dedication',
            ]);
        }

        // ── Different status exists (cross-status) → allow ────────────────────
        // e.g. has Baptismal, adding Dedication — or has Dedication, adding Baptismal
        return response()->json([
            'duplicate' => false,
            'reason'    => 'available',
        ]);
    }
}
