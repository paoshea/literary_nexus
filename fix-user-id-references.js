#!/usr/bin/env node

// Script to fix all user ID references in server/routes.ts
import fs from 'fs';
import path from 'path';

const filePath = './server/routes.ts';
let content = fs.readFileSync(filePath, 'utf8');

// Fix all occurrences of req.user?.id || req.user?.id pattern
content = content.replace(/req\.user\?\.\id \|\| req\.user\?\.\id/g, '(req.user as any)?.id');

// Fix other req.user?.id references that need casting
content = content.replace(/const userId = req\.user\?\.\id;/g, 'const userId = (req.user as any)?.id;');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed user ID references in server/routes.ts');