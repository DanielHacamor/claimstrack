<?php

namespace Tests\Feature;

use App\Models\Claim;
use App\Models\Policy;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardStatsTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_dashboard_totals_are_scoped_to_the_authenticated_customer(): void
    {
        $customer = $this->createUser('customer');
        $otherCustomer = $this->createUser('customer');
        $policy = $this->createPolicy($customer);
        $otherPolicy = $this->createPolicy($otherCustomer);

        $this->createClaim($policy, $customer, 'under_review', 75000);
        $this->createClaim($policy, $customer, 'paid', 25000);
        $this->createClaim($otherPolicy, $otherCustomer, 'under_review', 900000);

        $this->actingAs($customer)
            ->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.total_paid', 25000)
            ->assertJsonPath('data.pending_amount', 75000)
            ->assertJsonPath('data.pending_count', 1)
            ->assertJsonPath('data.active_policies', 1)
            ->assertJsonPath('data.total_claims', 2)
            ->assertJsonPath('data.claim_amount_below_100k', 1);
    }

    public function test_claim_search_and_filters_are_applied_before_pagination(): void
    {
        $officer = $this->createUser('officer');
        $customer = $this->createUser('customer', 'Bolaji Adebayo');
        $policy = $this->createPolicy($customer);
        $claim = $this->createClaim($policy, $customer, 'under_review', 150000);
        $this->createClaim($policy, $customer, 'paid', 300000);

        $this->actingAs($officer)
            ->getJson('/api/claims?search=Bolaji&status=under_review')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.data.0.id', $claim->id)
            ->assertJsonPath('data.data.0.customer.name', 'Bolaji Adebayo');
    }

    public function test_claim_details_are_available_to_the_owner_and_forbidden_to_other_customers(): void
    {
        $owner = $this->createUser('customer');
        $otherCustomer = $this->createUser('customer');
        $policy = $this->createPolicy($owner);
        $claim = $this->createClaim($policy, $owner, 'submitted', 50000);

        $this->actingAs($owner)->getJson("/api/claims/{$claim->id}")->assertOk();
        $this->actingAs($otherCustomer)->getJson("/api/claims/{$claim->id}")->assertForbidden();
    }

    private function createUser(string $role, string $name = 'Test User'): User
    {
        static $sequence = 0;
        $sequence++;

        return User::create([
            'name' => $name,
            'email' => "user{$sequence}@claim.com",
            'password' => 'password',
            'role' => $role,
        ]);
    }

    private function createPolicy(User $customer): Policy
    {
        static $sequence = 0;
        $sequence++;

        return Policy::create([
            'policy_number' => "POL-TEST-{$sequence}",
            'customer_id' => $customer->id,
            'type' => 'auto',
            'coverage_amount' => 500000,
            'premium' => 1200,
            'start_date' => now()->subMonth()->toDateString(),
            'end_date' => now()->addYear()->toDateString(),
            'status' => 'active',
        ]);
    }

    private function createClaim(Policy $policy, User $customer, string $status, float $amount): Claim
    {
        return Claim::create([
            'policy_id' => $policy->id,
            'customer_id' => $customer->id,
            'incident_date' => now()->subDays(3)->toDateString(),
            'description' => 'Test claim with sufficient detail.',
            'claim_amount' => $amount,
            'status' => $status,
        ]);
    }
}
