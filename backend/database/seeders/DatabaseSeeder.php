<?php

namespace Database\Seeders;

use App\Models\Claim;
use App\Models\ClaimStatusHistory;
use App\Models\Policy;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create(['name'=>'ClaimTrack Admin','email'=>'admin@claim.com','password'=>Hash::make('password'),'role'=>'admin']);

        $officers=[];
        foreach(['officer1@claim.com','officer2@claim.com'] as $index=>$email) {
            $officers[]=User::create(['name'=>'Claims Officer '.($index+1),'email'=>$email,'password'=>Hash::make('password'),'role'=>'officer']);
        }

        $customers=[];
        foreach(['john@claim.com','mary@claim.com','david@claim.com'] as $email) {
            $customers[]=User::create(['name'=>explode('@',$email)[0],'email'=>$email,'password'=>Hash::make('password'),'role'=>'customer']);
        }

        $types=['auto','home','health','life'];
        $policies=[];
        foreach([2,2,1] as $customerIndex=>$count) {
            for($i=0;$i<$count;$i++) {
                $policies[]=Policy::create([
                    'policy_number'=>'POL-'.str_pad((string)(count($policies)+1),5,'0',STR_PAD_LEFT),
                    'customer_id'=>$customers[$customerIndex]->id,
                    'type'=>$types[($customerIndex+$i)%4],
                    'coverage_amount'=>50000+($i*10000),
                    'premium'=>1200+$i*100,
                    'start_date'=>'2026-01-01',
                    'end_date'=>'2026-12-31',
                    'status'=>'active',
                ]);
            }
        }

        $statuses=['submitted','under_review','need_info','approved','paid','rejected'];
        foreach($statuses as $index=>$status) {
            $policy=$policies[$index%count($policies)];
            $claim=Claim::create([
                'policy_id'=>$policy->id,
                'customer_id'=>$policy->customer_id,
                'incident_date'=>now()->subDays(10+$index)->toDateString(),
                'description'=>'Sample claim for training and system demonstration.',
                'claim_amount'=>1500+($index*500),
                'status'=>$status,
                'officer_id'=>$status==='submitted'?null:$officers[$index%2]->id,
            ]);
            ClaimStatusHistory::create(['claim_id'=>$claim->id,'from_status'=>null,'to_status'=>'submitted','changed_by'=>$policy->customer_id,'note'=>'Claim submitted']);
            if($status!=='submitted') {
                $historyStatus=in_array($status,['need_info','under_review'],true)?$status:'under_review';
                ClaimStatusHistory::create(['claim_id'=>$claim->id,'from_status'=>'submitted','to_status'=>$historyStatus,'changed_by'=>$officers[$index%2]->id,'note'=>'Claim is being reviewed']);
            }
            if(in_array($status,['approved','paid','rejected'],true)) {
                ClaimStatusHistory::create(['claim_id'=>$claim->id,'from_status'=>'under_review','to_status'=>$status,'changed_by'=>$officers[$index%2]->id,'note'=>'Status updated during review']);
            }
        }
    }
}
