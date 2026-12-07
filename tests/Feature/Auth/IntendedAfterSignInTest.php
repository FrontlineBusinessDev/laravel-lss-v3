<?php

use App\Models\User;
use App\Support\Permissions;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

// A tab signed out on an admin page saves it for after sign-in; whoever signs in next lands there only when their
// role opens it (App\Auth\Intended).

beforeEach(function () {
    Permission::findOrCreate(Permissions::MANAGE_SEMINARS, 'web');
    Role::findOrCreate('trainee', 'web');
    Role::findOrCreate('admin', 'web')->givePermissionTo(Permissions::MANAGE_SEMINARS);
});

it('sends a trainee to their dashboard instead of an admin page left in the browser', function () {
    $user = User::factory()->create()->assignRole('trainee');

    $this->get('/seminars/email-notification')->assertRedirect(route('login'));
    $this->post(route('login.store'), ['email' => $user->email, 'password' => '123123qQ!'])
        ->assertRedirect(route('trainee.dashboard'));
});

it('still opens the saved admin page for an admin', function () {
    $user = User::factory()->create()->assignRole('admin');

    $this->get('/seminars/email-notification')->assertRedirect(route('login'));
    $this->post(route('login.store'), ['email' => $user->email, 'password' => '123123qQ!'])
        ->assertRedirect('/seminars/email-notification');
});

it('never saves a signed-out background call as the page to open after sign-in', function () {
    $this->get('/seminars/email-notification', ['Sec-Fetch-Mode' => 'cors', 'Sec-Fetch-Dest' => 'empty'])->assertUnauthorized();
    $this->assertNull(session('url.intended'));
});

it('still sends a signed-out page load or Inertia visit to sign in', function () {
    $this->get('/seminars/email-notification', ['Sec-Fetch-Mode' => 'navigate'])->assertRedirect(route('login'));
    $this->get('/seminars/email-notification', ['Sec-Fetch-Mode' => 'cors', 'X-Inertia' => 'true'])->assertRedirect(route('login'));
});
