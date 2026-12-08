<?php

namespace App\Services;

use App\Models\MailSetting;
use Illuminate\Support\Facades\Mail;

class MailSettingsService
{
    public function current(): ?MailSetting
    {
        return MailSetting::query()->find(1);
    }

    public function configured(): bool
    {
        return $this->current()?->isConfigured() ?? false;
    }

    public function apply(MailSetting $settings): void
    {
        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp' => [
                'transport' => 'smtp',
                'scheme' => $settings->encryption === 'ssl' ? 'smtps' : 'smtp',
                'host' => $settings->host,
                'port' => $settings->port,
                'username' => $settings->username,
                'password' => $settings->password,
                'timeout' => 10,
                'local_domain' => parse_url(config('app.url'), PHP_URL_HOST) ?: 'localhost',
            ],
            'mail.from.address' => $settings->from_address,
            'mail.from.name' => $settings->from_name ?: config('app.name'),
        ]);

        Mail::setDefaultDriver('smtp');
        Mail::purge('smtp');
    }
}
