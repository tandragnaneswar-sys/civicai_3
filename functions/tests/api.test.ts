import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { api } from '../src/index';

// Mock the AI services so we don't hit real APIs during testing
vi.mock('../src/services/ai.service', () => ({
  analyzeImageOCR: vi.fn().mockResolvedValue('Mocked OCR text'),
  classifyIssueWithGemini: vi.fn().mockResolvedValue({
    category: 'water',
    urgency_score: 8,
    urgency_label: 'high',
    location_hint: 'Central District',
    key_entities: ['well'],
    summary: 'Water well is dry.',
    confidence: 0.9,
  }),
}));

describe('CivicAI API', () => {
  it('should process a public report successfully', async () => {
    const res = await request(api)
      .post('/report')
      .send({
        category: 'water',
        description: 'No water in the village well since yesterday',
        location: { lat: 21.1458, lng: 79.0882 },
      });
      
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('fake_id');
  });

  it('should process an upload via AI pipeline successfully', async () => {
    const res = await request(api)
      .post('/process-upload')
      .send({
        org_id: 'demo_org',
        uploaded_by: 'public',
        raw_text: 'The well is dry',
      });
      
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body.issue).toHaveProperty('category', 'water');
    expect(res.body.issue).toHaveProperty('urgency_score', 8);
  });
});
