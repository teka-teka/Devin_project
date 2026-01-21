import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Loader2, Upload, Mic } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
  const [file, setFile] = useState<File | null>(null)
  const [startTimestamp, setStartTimestamp] = useState('00:00:00')
  const [transcription, setTranscription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setError('')
    }
  }

  const handleTranscribe = async () => {
    if (!file) {
      setError('ファイルをアップロードしてください')
      return
    }

    setIsLoading(true)
    setError('')
    setTranscription('')

    const formData = new FormData()
    formData.append('file', file)
    formData.append('start_timestamp', startTimestamp)

    try {
      const response = await fetch(`${API_URL}/transcribe`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('書き起こしに失敗しました')
      }

      const data = await response.json()
      setTranscription(`開始タイムコード: ${data.start_timestamp}\n検出言語: ${data.language}\n\n${data.text}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '書き起こし中にエラーが発生しました')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && (droppedFile.type.startsWith('audio/') || droppedFile.type.startsWith('video/'))) {
      setFile(droppedFile)
      setError('')
    } else {
      setError('音声または動画ファイルをアップロードしてください')
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Mic className="h-6 w-6" />
              音声・動画 書き起こし（タイムスタンプ対応）
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="file">音声 / 動画ファイル</Label>
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-gray-400 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className="h-10 w-10 mx-auto text-gray-400 mb-2" />
                {file ? (
                  <p className="text-sm text-gray-700">{file.name}</p>
                ) : (
                  <p className="text-sm text-gray-500">
                    クリックまたはドラッグ＆ドロップでファイルをアップロード
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timestamp">開始タイムスタンプ（HH:MM:SS）</Label>
              <Input
                id="timestamp"
                type="text"
                value={startTimestamp}
                onChange={(e) => setStartTimestamp(e.target.value)}
                placeholder="00:00:00"
                className="max-w-xs"
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm">{error}</div>
            )}

            <Button
              onClick={handleTranscribe}
              disabled={isLoading || !file}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  書き起こし中...
                </>
              ) : (
                '書き起こし開始'
              )}
            </Button>

            <div className="space-y-2">
              <Label htmlFor="result">書き起こし結果</Label>
              <Textarea
                id="result"
                value={transcription}
                readOnly
                placeholder="書き起こし結果がここに表示されます"
                className="min-h-80 font-mono text-sm"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App
