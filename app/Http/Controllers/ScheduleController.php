<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Schedule;
use App\Http\Requests\StoreScheduleRequest;
use App\Http\Requests\UpdateScheduleRequest;
use Inertia\Inertia;

class ScheduleController extends Controller
{
    /**
     * Display the calendar with all schedules.
     */
    public function index()
    {
        return Inertia::render('Calendar/CalendarIndex', [
            'schedules'  => Schedule::with('category')->orderBy('start')->get(),
            'categories' => Category::orderBy('name')->get(),
        ]);
    }

    /**
     * Store a newly created schedule.
     */
    public function store(StoreScheduleRequest $request)
    {
        Schedule::create($request->validated());

        return redirect()->route('admin.calendar')->with('success', 'Schedule created successfully.');
    }

    /**
     * Update the specified schedule.
     */
    public function update(UpdateScheduleRequest $request, Schedule $schedule)
    {
        $schedule->update($request->validated());

        return redirect()->route('admin.calendar')->with('success', 'Schedule updated successfully.');
    }

    /**
     * Remove the specified schedule.
     */
    public function destroy(Schedule $schedule)
    {
        $schedule->delete();

        return redirect()->route('admin.calendar')->with('success', 'Schedule deleted successfully.');
    }
}
