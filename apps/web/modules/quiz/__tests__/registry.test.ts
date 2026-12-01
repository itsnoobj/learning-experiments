import { describe, it, expect } from 'vitest';
import { quizChallengeSchema } from '@field-guide/shared-types';
import { QUIZ_REGISTRY } from '../registry';

/** Every `type` literal in the shared schema's discriminated union. */
const schemaTypes = quizChallengeSchema.options.map((o) => o.shape.type.value);

describe('quiz registry', () => {
  it('has an entry with icon, label and render for every schema challenge type', () => {
    expect(schemaTypes.length).toBeGreaterThan(0);
    for (const type of schemaTypes) {
      const entry = QUIZ_REGISTRY[type];
      expect(entry, type).toBeDefined();
      expect(entry.label, type).toBeTruthy();
      expect(entry.icon, type).toBeTruthy();
      expect(typeof entry.render, type).toBe('function');
    }
  });

  it('has no entries for types missing from the schema', () => {
    expect(Object.keys(QUIZ_REGISTRY).sort()).toEqual([...schemaTypes].sort());
  });
});
