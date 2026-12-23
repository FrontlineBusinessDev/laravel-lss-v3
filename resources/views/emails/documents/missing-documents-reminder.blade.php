@extends('emails.layouts.base')

@section('title', 'Please submit your required documents')

@section('content')
            <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif; font-size:11.5px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:#378add; margin-bottom:12px;">Documents</div>

            <h1 style="font-family:'Plus Jakarta Sans',Arial,sans-serif; font-size:23px; font-weight:800; letter-spacing:-.02em; margin:0 0 14px; line-height:1.25; color:#14151a;">Please submit your required documents</h1>

            <p style="font-family:'Plus Jakarta Sans',Arial,sans-serif; font-size:14.5px; line-height:1.6; color:#4b5159; margin:0 0 12px;">Hi {{ $trainee->first_name }}, we are still missing the following documents on your record:</p>

            <ul style="font-family:'Plus Jakarta Sans',Arial,sans-serif; font-size:14.5px; line-height:1.6; color:#4b5159; margin:0 0 22px; padding-left:20px;">
                @foreach ($missing as $name)
                    <li>{{ $name }}</li>
                @endforeach
            </ul>

            <p style="font-family:'Plus Jakarta Sans',Arial,sans-serif; font-size:13px; line-height:1.6; color:#9099a3; margin:0;">Log in to the Trainee Portal, open My Info, then go to the Documents tab to upload them.</p>
@endsection
