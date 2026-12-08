<?php

namespace App\Notifications;

use App\Models\MailSetting;
use App\Services\MailSettingsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ClaimActivityNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public readonly string $event,
        public readonly string $claimNumber,
        public readonly string $customerName,
        public readonly string $policyNumber,
        public readonly string $claimStatus,
        public readonly string $summary,
        public readonly ?string $actorName = null,
    ) {
        $this->afterCommit();
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function shouldSend(object $notifiable, string $channel): bool
    {
        return $channel === 'mail' && app(MailSettingsService::class)->configured();
    }

    public function toMail(object $notifiable): MailMessage
    {
        $settings = MailSetting::query()->findOrFail(1);
        app(MailSettingsService::class)->apply($settings);

        $mail = (new MailMessage())
            ->subject("ClaimTrack: {$this->event} ({$this->claimNumber})")
            ->greeting("Hello {$notifiable->name},")
            ->line($this->summary)
            ->line("Claim: {$this->claimNumber}")
            ->line("Customer: {$this->customerName}")
            ->line("Policy: {$this->policyNumber}")
            ->line("Current status: " . str_replace('_', ' ', $this->claimStatus));

        if ($this->actorName) {
            $mail->line("Updated by: {$this->actorName}");
        }

        return $mail->line('Sign in to ClaimTrack to view the claim details.');
    }
}
