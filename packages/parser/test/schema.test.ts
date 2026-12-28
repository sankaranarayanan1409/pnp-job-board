import { readFileSync, readdirSync } from 'node:fs';
import Ajv from 'ajv/dist/2020.js';
import { expect, test } from 'vitest';
import schema from '../schema/candidate-package.schema.json' with { type: 'json' };

const validate = new Ajv({ allowUnionTypes: true }).compile(schema);
const examples = new URL('../examples/', import.meta.url);

test.each(readdirSync(examples))('example %s matches the schema', (name) => {
  validate(JSON.parse(readFileSync(new URL(name, examples), 'utf8')));
  expect(validate.errors).toBeNull();
});

test('a role without a start date is rejected', () => {
  const pkg = JSON.parse(readFileSync(new URL('promoted-at-one-company.json', examples), 'utf8'));
  delete pkg.experience[0].roles[0].startDate;
  expect(validate(pkg)).toBe(false);
});
