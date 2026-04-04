import { useState, useRef, useEffect, useCallback } from 'react'
import { AnnotationType } from '../types'

const ANNOTATION_COLORS = {
  [AnnotationType.MEAT]: { bg: 'rgba(251, 146, 60, 0.3)', border: '#fb923c', label: '🥩 肉' },
  [AnnotationType.VEGETABLE]: { bg: 'rgba(34, 197, 94, 0.3)', border: '#22c55e', label: '🥬 菜' },
  [AnnotationType.STAPLE]: { bg: 'rgba(251, 191, 36, 0.3)', border: '#fbbf24', label: '🍚 主食' },
}

export default function ImageAnnotator({ image, annotations = [], onAnnotationsChange, disabled = false }) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentAnnotation, setCurrentAnnotation] = useState(null)
  const [selectedType, setSelectedType] = useState(AnnotationType.MEAT)
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [imageLoaded, setImageLoaded] = useState(false)

  const loadImage = useCallback(() => {
    if (!image) return

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const container = containerRef.current
      if (!container) return

      const containerWidth = container.clientWidth
      const scale = containerWidth / img.width
      const width = containerWidth
      const height = img.height * scale

      setImageSize({ width, height })
      setImageLoaded(true)
    }
    img.src = image
  }, [image])

  useEffect(() => {
    loadImage()
  }, [loadImage])

  useEffect(() => {
    if (!imageLoaded || disabled) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    ctx.clearRect(0, 0, imageSize.width, imageSize.height)

    for (const annotation of annotations) {
      drawAnnotation(ctx, annotation)
    }

    if (currentAnnotation) {
      drawAnnotation(ctx, currentAnnotation)
    }
  }, [annotations, currentAnnotation, imageSize, imageLoaded, disabled])

  const drawAnnotation = (ctx, annotation) => {
    const { position, type } = annotation
    const colors = ANNOTATION_COLORS[type] || ANNOTATION_COLORS[AnnotationType.MEAT]

    ctx.beginPath()
    ctx.arc(position.x, position.y, position.radius, 0, Math.PI * 2)
    ctx.fillStyle = colors.bg
    ctx.fill()
    ctx.strokeStyle = colors.border
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.font = '12px system-ui'
    ctx.fillStyle = colors.border
    ctx.fillText(colors.label, position.x - 20, position.y - position.radius - 5)
  }

  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    let clientX, clientY
    if (e.touches) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    }
  }

  const handleStart = (e) => {
    if (disabled) return
    e.preventDefault()

    const pos = getCanvasCoordinates(e)
    setIsDrawing(true)
    setCurrentAnnotation({
      id: Date.now().toString(),
      type: selectedType,
      position: { x: pos.x, y: pos.y, radius: 0 },
    })
  }

  const handleMove = (e) => {
    if (!isDrawing || disabled || !currentAnnotation) return
    e.preventDefault()

    const pos = getCanvasCoordinates(e)
    const dx = pos.x - currentAnnotation.position.x
    const dy = pos.y - currentAnnotation.position.y
    const radius = Math.sqrt(dx * dx + dy * dy)

    setCurrentAnnotation({
      ...currentAnnotation,
      position: {
        ...currentAnnotation.position,
        radius,
      },
    })
  }

  const handleEnd = () => {
    if (!isDrawing || disabled || !currentAnnotation) return

    if (currentAnnotation.position.radius > 10) {
      const newAnnotations = [...annotations, currentAnnotation]
      onAnnotationsChange(newAnnotations)
    }

    setIsDrawing(false)
    setCurrentAnnotation(null)
  }

  const handleDeleteAnnotation = (id) => {
    const newAnnotations = annotations.filter(a => a.id !== id)
    onAnnotationsChange(newAnnotations)
  }

  const clearAllAnnotations = () => {
    onAnnotationsChange([])
  }

  if (!image) {
    return null
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">图片标注</span>
        {annotations.length > 0 && (
          <button
            onClick={clearAllAnnotations}
            className="text-xs text-red-500 hover:text-red-600"
            disabled={disabled}
          >
            清除全部
          </button>
        )}
      </div>

      <div className="flex gap-2 mb-3">
        {Object.entries(ANNOTATION_COLORS).map(([type, colors]) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            disabled={disabled}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
              selectedType === type
                ? 'ring-2 ring-offset-1 ring-gray-400 dark:ring-gray-500'
                : 'opacity-60 hover:opacity-100'
            }`}
            style={{
              backgroundColor: colors.bg,
              border: `1px solid ${colors.border}`,
              color: colors.border,
            }}
          >
            {colors.label}
          </button>
        ))}
      </div>

      <div
        ref={containerRef}
        className="relative rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700"
        style={{ minHeight: '200px' }}
      >
        <img
          src={image}
          alt="食物图片"
          className="w-full h-auto block"
          style={{ visibility: imageLoaded ? 'visible' : 'hidden' }}
        />

        {imageLoaded && (
          <canvas
            ref={canvasRef}
            width={imageSize.width}
            height={imageSize.height}
            className="absolute inset-0 w-full h-full touch-none"
            onMouseDown={handleStart}
            onMouseMove={handleMove}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
            style={{ cursor: disabled ? 'default' : 'crosshair' }}
          />
        )}
      </div>

      {annotations.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {annotations.map((annotation, index) => {
            const colors = ANNOTATION_COLORS[annotation.type]
            return (
              <div
                key={annotation.id}
                className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs"
                style={{ backgroundColor: colors.bg, border: `1px solid ${colors.border}` }}
              >
                <span style={{ color: colors.border }}>{colors.label}</span>
                <button
                  onClick={() => handleDeleteAnnotation(annotation.id)}
                  disabled={disabled}
                  className="ml-1 hover:opacity-70"
                >
                  <svg className="w-3 h-3" style={{ color: colors.border }} viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            )
          })}
        </div>
      )}

      <p className="text-xs text-gray-400 dark:text-gray-500">
        点击图片并拖动圈选食物区域：🥩 肉 / 🥬 菜 / 🍚 主食
      </p>
    </div>
  )
}
