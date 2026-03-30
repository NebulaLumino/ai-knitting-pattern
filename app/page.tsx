'use client';

import { useState } from 'react';

const ACCENT = 'from-violet-600 to-violet-800';
const BG = 'bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900';

interface FormState {
  projectType: string;
  skillLevel: string;
  itemToMake: string;
  yarnWeight: string;
  desiredSize: string;
  colorPreference: string;
}

const PROJECT_TYPES = ['Knitting', 'Crochet', 'Both'];
const SKILLS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const YARN_WEIGHTS = ['Lace (0)', 'Fingering (1)', 'Sport (2)', 'DK (3)', 'Worsted (4)', 'Aran (5)', 'Bulky (6)', 'Super Bulky (7)'];
const SIZES = ['Newborn/Infant', 'Child (2-8 yrs)', 'Teen', 'Adult S/M', 'Adult L/XL', 'Adult XXL+', 'Custom'];
const COLORS = ['Neutrals/Beige', 'Pastels', 'Bold Colors', 'Variegated/Multi', 'Dark Tones', 'Rainbow'];

export default function KnittingPatternPage() {
  const [form, setForm] = useState<FormState>({
    projectType: '',
    skillLevel: '',
    itemToMake: '',
    yarnWeight: '',
    desiredSize: '',
    colorPreference: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleChange = (field: keyof FormState, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(form).some(v => !v)) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);
    setResult('');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are a professional knitting and crochet pattern designer. Generate a complete, detailed pattern for the following project.

Project Type: ${form.projectType}
Skill Level: ${form.skillLevel}
Item to Make: ${form.itemToMake}
Yarn Weight: ${form.yarnWeight}
Desired Size: ${form.desiredSize}
Color Preference: ${form.colorPreference}

Include:
1. Pattern overview and difficulty rating
2. Materials needed (yarn, hooks/needles, notions)
3. Gauge information
4. Abbreviations glossary
5. Row-by-row or round-by-round written instructions
6. Chart instructions (if applicable)
7. Assembly and finishing steps
8. Pattern notes and tips for beginners
9. Suggested modifications for different sizes`,
        }),
      });
      const data = await res.json();
      setResult(data.result || data.error || 'No response received.');
    } catch {
      setError('Failed to generate pattern. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`min-h-screen ${BG} text-white p-6`}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <div className={`inline-block px-4 py-1 rounded-full bg-gradient-to-r ${ACCENT} text-white text-sm font-medium mb-3`}>
            🧶 Knitting & Crochet
          </div>
          <h1 className="text-4xl font-bold mb-2">Pattern Generator</h1>
          <p className="text-gray-400">Design custom knitting and crochet patterns tailored to your skill level and yarn preferences.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-xl font-semibold text-white">Pattern Details</h2>

            {[
              { label: 'Project Type', field: 'projectType', options: PROJECT_TYPES },
              { label: 'Skill Level', field: 'skillLevel', options: SKILLS },
              { label: 'Item to Make', field: 'itemToMake', options: ['Sweater', 'Cardigan', 'Scarf', 'Hat', 'Mittens/Gloves', 'Blanket/Afghan', 'Socks', 'Shawl/Wrap', 'Baby Item', 'Toy/Amigurumi', 'Bag/Purse', 'Home Decor'] },
              { label: 'Yarn Weight', field: 'yarnWeight', options: YARN_WEIGHTS },
              { label: 'Desired Size', field: 'desiredSize', options: SIZES },
              { label: 'Color Preference', field: 'colorPreference', options: COLORS },
            ].map(({ label, field, options }) => (
              <div key={field}>
                <label className="block text-sm text-gray-300 mb-2">{label}</label>
                <select
                  value={form[field as keyof FormState]}
                  onChange={e => handleChange(field as keyof FormState, e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  <option value="">Select {label}</option>
                  {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            ))}

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r ${ACCENT} hover:opacity-90 transition-opacity disabled:opacity-50`}
            >
              {loading ? 'Generating Pattern...' : 'Generate Pattern'}
            </button>
          </form>

          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Your Pattern</h2>
            {loading && (
              <div className="flex items-center justify-center h-64 text-gray-400">
                <div className="animate-pulse text-center">
                  <div className="text-4xl mb-3">🧶</div>
                  <p>Crafting your pattern...</p>
                </div>
              </div>
            )}
            {!loading && !result && (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <p className="text-center">Fill in the form and click<br />&quot;Generate Pattern&quot;<br />to get started.</p>
              </div>
            )}
            {result && (
              <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap overflow-auto max-h-[600px]">
                {result}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
