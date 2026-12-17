<?php

namespace App\Http\Controllers\v1\Developer\Leave;

use App\Http\Controllers\v1\Controller;
use App\Models\LeaveRequest;
use Inertia\Inertia;
use Inertia\Response;

class LeaveController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('developer/leave/index', [
            'counts' => [
                'pending' => LeaveRequest::where('status', 'pending')->count(),
                'approved' => LeaveRequest::where('status', 'approved')->count(),
                'declined' => LeaveRequest::where('status', 'declined')->count(),
            ],
        ])->asCsr();
    }
}
