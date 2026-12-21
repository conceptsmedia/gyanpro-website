<?php
// GyanPro content admin: settings.
// The live password is stored (hashed) in the data folder once it is changed from the admin.
// Until then, the temporary login below is used. Change it from Admin -> Account after the first login.

return [
    // Temporary login (password is stored as a bcrypt hash, never in plain text)
    'default_user' => 'gyanpro-admin',
    'default_hash' => '$2y$12$FBURC08ECvh..s3w2HzanOOhHXNp75CYlgYKGinJS3Y3I97SV6Dwm',

    // Where content is stored. The first folder that can be created and written is used.
    // Outside the web root first, so redeploying the site never overwrites content.
    'data_dirs' => [
        dirname(__DIR__, 2) . '/gyanpro-cms-data',
        __DIR__ . '/data',
    ],

    // Uploaded images live in /uploads/ at the web root (created on first upload).
    'upload_dir' => dirname(__DIR__) . '/uploads',
    'upload_url' => '/uploads/',
    'max_upload_mb' => 5,

    // Site address used for canonical links (no trailing slash)
    'site_url' => 'https://gyanpro.com',
];
