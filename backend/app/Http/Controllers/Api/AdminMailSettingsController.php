<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MailSetting;
use App\Services\MailSettingsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class AdminMailSettingsController extends Controller
{
    public function show()
    {
        $settings = MailSetting::query()->find(1);

        return response()->json([
            'success' => true,
            'data' => [
                'enabled' => $settings?->enabled ?? false,
                'host' => $settings?->host ?? '',
                'port' => $settings?->port ?? 587,
                'encryption' => $settings?->encryption ?? 'tls',
                'username' => $settings?->username ?? '',
                'from_address' => $settings?->from_address ?? '',
                'from_name' => $settings?->from_name ?? '',
                'password_configured' => filled($settings?->password),
                'configured' => $settings?->isConfigured() ?? false,
            ],
            'message' => 'Mail settings retrieved',
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'enabled' => ['required', 'boolean'],
            'host' => [Rule::requiredIf($request->boolean('enabled')), 'nullable', 'string', 'max:255'],
            'port' => ['required', 'integer', 'between:1,65535'],
            'encryption' => ['required', 'in:none,tls,ssl'],
            'username' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:1000'],
            'from_address' => [Rule::requiredIf($request->boolean('enabled')), 'nullable', 'email', 'max:255'],
            'from_name' => ['nullable', 'string', 'max:255'],
        ]);

        $settings = MailSetting::query()->find(1);
        if (!$settings) {
            $settings = new MailSetting();
            $settings->id = 1;
        }
        $password = $data['password'] ?? '';
        unset($data['password']);

        $settings->fill($data);
        if ($password !== '') {
            $settings->password = $password;
        }
        $settings->save();

        return response()->json([
            'success' => true,
            'data' => [
                'enabled' => $settings->enabled,
                'host' => $settings->host,
                'port' => $settings->port,
                'encryption' => $settings->encryption,
                'username' => $settings->username,
                'from_address' => $settings->from_address,
                'from_name' => $settings->from_name,
                'password_configured' => filled($settings->password),
                'configured' => $settings->isConfigured(),
            ],
            'message' => 'Mail settings saved',
        ]);
    }

    public function test(Request $request, MailSettingsService $mailSettings)
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:255']]);
        $settings = MailSetting::query()->find(1);

        if (!$settings?->isConfigured()) {
            return response()->json([
                'success' => false,
                'message' => 'Enable and save complete SMTP settings before sending a test email.',
                'errors' => null,
            ], 422);
        }

        try {
            $mailSettings->apply($settings);
            Mail::mailer('smtp')->raw(
                'This is a test message from your ClaimTrack SMTP configuration.',
                fn ($message) => $message->to($data['email'])->subject('ClaimTrack SMTP test')
            );
        } catch (TransportExceptionInterface $exception) {
            Log::warning('ClaimTrack SMTP test failed', ['exception' => $exception::class]);

            return response()->json([
                'success' => false,
                'message' => 'The SMTP server could not send the test email. Check the host, port, encryption, and credentials.',
                'errors' => null,
            ], 422);
        }

        return response()->json([
            'success' => true,
            'data' => null,
            'message' => 'Test email sent',
        ]);
    }
}
