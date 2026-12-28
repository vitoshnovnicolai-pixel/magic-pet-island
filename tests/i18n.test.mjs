import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SUPPORTED_LOCALES,initialLocale,translateText} from '../docs/i18n.mjs';

test('locale chooser respects saved language, then Telegram and browser preferences',()=>{
 assert.deepEqual(SUPPORTED_LOCALES,['ru','en']);
 assert.equal(initialLocale({saved:'ru',telegramCode:'en'}),'ru');
 assert.equal(initialLocale({telegramCode:'en-US',browserCode:'ru-RU'}),'en');
 assert.equal(initialLocale({browserCode:'ru-RU'}),'ru');
 assert.equal(initialLocale({browserCode:'nl-NL'}),'ru');
});

test('English translates static and dynamic game text while Russian remains unchanged',()=>{
 assert.equal(translateText('Редкие находки','en'),'Rare finds');
 assert.equal(translateText('Лесная жемчужина','en'),'Forest pearl');
 assert.equal(translateText('Лесная бухта · Рыбалка у водопада','en'),'Forest cove · Waterfall fishing');
 assert.equal(translateText('Редкие находки','ru'),'Редкие находки');
});
