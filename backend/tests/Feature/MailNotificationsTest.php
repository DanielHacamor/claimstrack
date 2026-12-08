<?php

namespace Tests\Feature;

use App\Models\Claim;
use App\Models\MailSetting;
use App\Models\Policy;
use App\Models\User;
use App\Notifications\ClaimActivityNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class MailNotificationsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_save_smtp_settings_without_exposing_the_encrypted_password(): void
    {
        $admin = $this->createUser('admin');

        $this->actingAs($admin)->putJson('/api/admin/settings/mail', [
            'enabled' => true,
            'host' => 'smtp.example.com',
            'port' => 587,
            'encryption' => 'tls',
            'username' => 'smtp-user',
            'password' => 'smtp-secret',
            'from_address' => 'claims@example.com',
            'from_name' => 'ClaimTrack',
        ])->assertOk()
            ->assertJsonPath('data.configured', true)
            ->assertJsonPath('data.password_configured', true)
            ->assertJsonMissingPath('data.password');

        $storedPassword = DB::table('mail_settings')->value('password');
        $this->assertNotSame('smtp-secret', $storedPassword);

        $this->actingAs($admin)->getJson('/api/admin/settings/mail')
            ->assertOk()
            ->assertJsonMissingPath('data.password');
    }

    public function test_non_admin_cannot_read_or_update_mail_settings(): void
    {
        $customer = $this->createUser('customer');

        $this->actingAs($customer)->getJson('/api/admin/settings/mail')->assertForbidden();
        $this->actingAs($customer)->putJson('/api/admin/settings/mail', [])->assertForbidden();
    }

    public function test_new_claim_notifies_customer_and_admins_but_not_unassigned_officers(): void
    {
        Notification::fake();
        $this->enableMail();
        $customer = $this->createUser('customer');
        $admin = $this->createUser('admin');
        $officer = $this->createUser('officer');
        $policy = $this->createPolicy($customer);

        $this->actingAs($customer)->postJson('/api/claims', [
            'policy_id' => $policy->id,
            'incident_date' => now()->subDay()->toDateString(),
            'description' => 'Damage occurred during a recent trip.',
            'claim_amount' => 120000,
        ])->assertCreated();

        Notification::assertSentTo($customer, ClaimActivityNotification::class);
        Notification::assertSentTo($admin, ClaimActivityNotification::class);
        Notification::assertNotSentTo($officer, ClaimActivityNotification::class);
    }

    public function test_status_update_notifies_the_customer_admins_and_assigned_officer(): void
    {
        Notification::fake();
        $this->enableMail();
        $customer = $this->createUser('customer');
        $admin = $this->createUser('admin');
        $officer = $this->createUser('officer');
        $policy = $this->createPolicy($customer);
        $claim = $this->createClaim($policy, $customer);

        $this->actingAs($officer)->patchJson("/api/claims/{$claim->id}/status", [
            'status' => 'under_review',
        ])->assertOk();

        Notification::assertSentTo($customer, ClaimActivityNotification::class);
        Notification::assertSentTo($admin, ClaimActivityNotification::class);
        Notification::assertSentTo($officer, ClaimActivityNotification::class);
        $this->assertDatabaseHas('claims', ['id' => $claim->id, 'officer_id' => $officer->id]);
    }

    public function test_document_upload_notifies_the_customer_admins_and_assigned_officer(): void
    {
        Notification::fake();
        Storage::fake('private');
        $this->enableMail();
        $customer = $this->createUser('customer');
        $admin = $this->createUser('admin');
        $officer = $this->createUser('officer');
        $policy = $this->createPolicy($customer);
        $claim = $this->createClaim($policy, $customer);
        $claim->update(['officer_id' => $officer->id]);

        $this->actingAs($customer)
            ->post("/api/claims/{$claim->id}/documents", [
                'file' => UploadedFile::fake()->image('receipt.jpg'),
            ])
            ->assertCreated();

        Notification::assertSentTo($customer, ClaimActivityNotification::class);
        Notification::assertSentTo($admin, ClaimActivityNotification::class);
        Notification::assertSentTo($officer, ClaimActivityNotification::class);
    }

    private function enableMail(): void
    {
        MailSetting::create([
            'enabled' => true,
            'host' => 'smtp.example.com',
            'port' => 587,
            'encryption' => 'tls',
            'username' => 'smtp-user',
            'password' => 'smtp-secret',
            'from_address' => 'claims@example.com',
            'from_name' => 'ClaimTrack',
        ]);
    }

    private function createUser(string $role): User
    {
        static $sequence = 0;
        $sequence++;

        return User::create([
            'name' => ucfirst($role) . ' User',
            'email' => "{$role}{$sequence}@claim.com",
            'password' => 'password',
            'role' => $role,
        ]);
    }

    private function createPolicy(User $customer): Policy
    {
        return Policy::create([
            'policy_number' => 'POL-' . $customer->id,
            'customer_id' => $customer->id,
            'type' => 'auto',
            'coverage_amount' => 500000,
            'premium' => 1200,
            'start_date' => now()->subMonth()->toDateString(),
            'end_date' => now()->addYear()->toDateString(),
            'status' => 'active',
        ]);
    }

    private function createClaim(Policy $policy, User $customer): Claim
    {
        return Claim::create([
            'policy_id' => $policy->id,
            'customer_id' => $customer->id,
            'incident_date' => now()->subDay()->toDateString(),
            'description' => 'Damage occurred during a recent trip.',
            'claim_amount' => 120000,
            'status' => 'submitted',
        ]);
    }
}
