import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const draftPath = path.resolve(process.cwd(), 'DRAFT_firestore.rules');
const rulesText = fs.readFileSync(fs.existsSync(rulesPath) ? rulesPath : draftPath, 'utf8');
const blueprint = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
);

void test('rules start with global default-deny safety net and rules_version 2', () => {
  assert.match(rulesText, /rules_version\s*=\s*'2'/);
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

void test('every collection in firebase-blueprint.json has an explicit match block', () => {
  const collections = Object.keys(blueprint.firestore).map((p) => p.split('/')[1]);
  for (const col of collections) {
    assert.match(
      rulesText,
      new RegExp(`match\\s+/${col}/\\{[a-zA-Z0-9_]+\\}`),
      `Missing match block for collection /${col}`
    );
  }
});

void test('Dirty Dozen #1: admin email check enforces email_verified == true', () => {
  assert.match(rulesText, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rulesText, /isVerifiedUser\(\)\s*&&\s*\(/);
});

void test('Dirty Dozen #2 & #9: draft books/podcasts/discounts and PII inquiries block blanket reads', () => {
  assert.match(rulesText, /allow list:\s*if resource\.data\.published == true \|\| isAdmin\(\)/);
  assert.match(rulesText, /allow list:\s*if resource\.data\.active == true \|\| isAdmin\(\)/);
  assert.match(rulesText, /match \/inquiries\/\{inquiryId\}[\s\S]*?allow get:\s*if isVerifiedUser\(\) && isValidId\(inquiryId\) && isAdmin\(\)/);
  assert.match(rulesText, /match \/inquiries\/\{inquiryId\}[\s\S]*?allow list:\s*if isVerifiedUser\(\) && isAdmin\(\)/);
});

void test('Dirty Dozen #3, #4, #5, #6, #7, #8, #10, #11, #12: strict key, range, URL, ID, timestamp & immutability gates exist', () => {
  assert.match(rulesText, /hasAll\(\[/);
  assert.match(rulesText, /hasOnly\(\[/);
  assert.match(rulesText, /discountPercent <= 95/);
  assert.match(rulesText, /isRequiredSafeUrl\(/);
  assert.match(rulesText, /isValidId\(/);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesText, /incoming\(\)\.status == 'new'/);
  assert.match(rulesText, /match \/admins\/\{adminUid\}[\s\S]*?allow create:[\s\S]*?isAdmin\(\)/);
  assert.match(rulesText, /match \/blogPosts\/\{postId\}[\s\S]*?allow list:\s*if resource\.data\.published == true \|\| isAdmin\(\)/);
  assert.match(rulesText, /match \/adminInvites\/\{adminEmail\}[\s\S]*?allow list:\s*if isVerifiedUser\(\) && isAdmin\(\)/);
  assert.match(rulesText, /isValidBlogPost\(incoming\(\), postId\)/);
  assert.match(rulesText, /isValidAdminInvite\(incoming\(\), adminEmail\)/);
  assert.match(rulesText, /data\.content\.size\(\) <= 15000/);
  assert.match(rulesText, /data\.message\.size\(\) <= 3000/);
});
