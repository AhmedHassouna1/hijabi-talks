<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'stripe' => [
        'key' => env('STRIPE_KEY', 'pk_test_sample_key_12345'),
        'secret' => env('STRIPE_SECRET', 'sk_test_sample_secret_12345'),
        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET', 'whsec_sample_secret_12345'),
    ],

    'zeffy' => [
        'api_key' => env('ZEFFY_API_KEY', ''),
        'webhook_secret' => env('ZEFFY_WEBHOOK_SECRET', ''),
        'donation_form_url' => env('ZEFFY_DONATION_FORM_URL', ''),
        'default_currency' => env('DEFAULT_CURRENCY', 'CAD'),
        'api_base_url' => env('ZEFFY_API_BASE_URL', 'https://api.zeffy.com/v1'),
    ],

];
