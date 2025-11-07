'use client'

import { useState, useRef } from 'react'
import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import { saveAs } from 'file-saver'

interface TemplateData {
  name: string
  content: ArrayBuffer
  placeholders: string[]
}

export default function Home() {
  const [template, setTemplate] = useState<TemplateData | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [language, setLanguage] = useState<'en' | 'hi'>('en')
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const translations = {
    en: {
      title: 'Smart DOCX Template Filler',
      subtitle: 'Upload a DOCX template with placeholders and fill them interactively',
      uploadBtn: 'Upload Template',
      noTemplate: 'No template uploaded',
      fillForm: 'Fill the form below',
      placeholder: 'Placeholder',
      value: 'Value',
      generate: 'Generate DOCX',
      clear: 'Clear Template',
      language: 'Language',
      instructions: 'Instructions: Use placeholders like {Name}, {FIR_No}, {Date_of_Incident} in your DOCX template'
    },
    hi: {
      title: 'स्मार्ट DOCX टेम्पलेट फिलर',
      subtitle: 'प्लेसहोल्डर के साथ DOCX टेम्पलेट अपलोड करें और उन्हें इंटरैक्टिव रूप से भरें',
      uploadBtn: 'टेम्पलेट अपलोड करें',
      noTemplate: 'कोई टेम्पलेट अपलोड नहीं किया गया',
      fillForm: 'नीचे दिया गया फॉर्म भरें',
      placeholder: 'प्लेसहोल्डर',
      value: 'मान',
      generate: 'DOCX जनरेट करें',
      clear: 'टेम्पलेट साफ़ करें',
      language: 'भाषा',
      instructions: 'निर्देश: अपने DOCX टेम्पलेट में {Name}, {FIR_No}, {Date_of_Incident} जैसे प्लेसहोल्डर का उपयोग करें'
    }
  }

  const t = translations[language]

  const extractPlaceholders = (content: ArrayBuffer): string[] => {
    try {
      const zip = new PizZip(content)
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      })

      const text = doc.getFullText()
      const placeholderRegex = /\{([^{}]+)\}/g
      const matches = text.match(placeholderRegex) || []
      const uniquePlaceholders = [...new Set(matches.map(m => m.slice(1, -1)))]

      return uniquePlaceholders
    } catch (error) {
      console.error('Error extracting placeholders:', error)
      return []
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    try {
      const arrayBuffer = await file.arrayBuffer()
      const placeholders = extractPlaceholders(arrayBuffer)

      setTemplate({
        name: file.name,
        content: arrayBuffer,
        placeholders
      })

      const initialFormData: Record<string, string> = {}
      placeholders.forEach(p => {
        initialFormData[p] = ''
      })
      setFormData(initialFormData)
    } catch (error) {
      alert('Error reading file: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (placeholder: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [placeholder]: value
    }))
  }

  const generateDocument = () => {
    if (!template) return

    setLoading(true)
    try {
      const zip = new PizZip(template.content)
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      })

      doc.render(formData)

      const output = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      })

      const fileName = template.name.replace('.docx', '_filled.docx')
      saveAs(output, fileName)

      alert('Document generated successfully!')
    } catch (error) {
      alert('Error generating document: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const clearTemplate = () => {
    setTemplate(null)
    setFormData({})
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">{t.title}</h1>
              <p className="text-gray-600">{t.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">{t.language}:</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'hi')}
                className="px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
              </select>
            </div>
          </div>

          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-800">{t.instructions}</p>
          </div>

          <div className="mb-8">
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 transition-colors"
            >
              {t.uploadBtn}
            </label>
            {template && (
              <div className="mt-4 flex items-center gap-4">
                <span className="text-gray-700">
                  <strong>{template.name}</strong> - {template.placeholders.length} placeholders found
                </span>
                <button
                  onClick={clearTemplate}
                  className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                >
                  {t.clear}
                </button>
              </div>
            )}
          </div>

          {template && template.placeholders.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">{t.fillForm}</h2>
              <div className="space-y-4">
                {template.placeholders.map((placeholder) => (
                  <div key={placeholder} className="flex flex-col">
                    <label className="text-sm font-medium text-gray-700 mb-2">
                      {placeholder}
                    </label>
                    <input
                      type="text"
                      value={formData[placeholder] || ''}
                      onChange={(e) => handleInputChange(placeholder, e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={`Enter ${placeholder}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {template && (
            <div className="flex gap-4">
              <button
                onClick={generateDocument}
                disabled={loading}
                className="px-8 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
              >
                {loading ? 'Processing...' : t.generate}
              </button>
            </div>
          )}

          {!template && !loading && (
            <div className="text-center py-12 text-gray-500">
              <svg
                className="mx-auto h-24 w-24 text-gray-400 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-xl">{t.noTemplate}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
