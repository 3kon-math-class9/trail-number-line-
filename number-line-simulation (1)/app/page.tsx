"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"

type Operation = "compare" | "distance" | "addition" | "subtraction" | "multiplication"

export default function NumberLine() {
  const [startNum, setStartNum] = useState<string>("0")
  const [secondNum, setSecondNum] = useState<string>("5")
  const [operation, setOperation] = useState<Operation>("addition")
  const [markerPosition, setMarkerPosition] = useState<number | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const [feedback, setFeedback] = useState<string>("")
  const [userAnswer, setUserAnswer] = useState<string>("")
  const [showInput, setShowInput] = useState(false)
  const [highlightedPoints, setHighlightedPoints] = useState<number[]>([])
  const [jumpPath, setJumpPath] = useState<number[]>([])
  const [currentJumpIndex, setCurrentJumpIndex] = useState<number>(0)
  const [bracketPoints, setBracketPoints] = useState<[number, number] | null>(null)
  const [comparisonSymbols, setComparisonSymbols] = useState<string[]>([])
  const [selectedSymbol, setSelectedSymbol] = useState<string>("")
  const [multiplicationInputs, setMultiplicationInputs] = useState({ stepSize: "3", jumps: "4" })
  const [calculationFormula, setCalculationFormula] = useState<string>("")

  const numberLineRef = useRef<HTMLDivElement>(null)
  const maxNumber = 20

  const getPositionFromNumber = (num: number): number => {
    return (num / maxNumber) * 100
  }

  const getNumberFromPosition = (positionPercent: number): number => {
    return Math.round((positionPercent / 100) * maxNumber)
  }

  const handleDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isAnimating || !numberLineRef.current) return
    const rect = numberLineRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100))
    const number = getNumberFromPosition(percent)
    setMarkerPosition(number)
  }

  const resetVisualization = () => {
    setFeedback("")
    setUserAnswer("")
    setShowInput(false)
    setHighlightedPoints([])
    setJumpPath([])
    setCurrentJumpIndex(0)
    setBracketPoints(null)
    setComparisonSymbols([])
    setSelectedSymbol("")
    setMarkerPosition(null)
    setCalculationFormula("")
  }

  const animateJumps = (path: number[], onComplete?: () => void) => {
    setIsAnimating(true)
    setJumpPath(path)
    setCurrentJumpIndex(0)

    let index = 0
    const interval = setInterval(() => {
      index++
      setCurrentJumpIndex(index)
      setMarkerPosition(path[index])

      if (index >= path.length - 1) {
        clearInterval(interval)
        setIsAnimating(false)
        if (onComplete) onComplete()
      }
    }, 500)
  }

  const handleShowOnNumberLine = () => {
    resetVisualization()

    const num1 = Number.parseInt(startNum)
    const num2 = Number.parseInt(secondNum)

    if (isNaN(num1) || isNaN(num2)) {
      setFeedback("Please enter valid numbers")
      return
    }

    if (num1 < 0 || num2 < 0 || num1 > maxNumber || num2 > maxNumber) {
      setFeedback(`Numbers must be between 0 and ${maxNumber}`)
      return
    }

    switch (operation) {
      case "compare":
        setHighlightedPoints([num1, num2])
        setComparisonSymbols(["<", ">", "="])
        setShowInput(true)
        break

      case "distance":
        const minNum = Math.min(num1, num2)
        const maxNum = Math.max(num1, num2)
        setHighlightedPoints([minNum, maxNum])
        setBracketPoints([minNum, maxNum])
        setShowInput(true)
        break

      case "addition":
        setCalculationFormula(`${num1} + ${num2} = ${num1 + num2}`)
        const addPath: number[] = [num1]
        for (let i = 1; i <= num2; i++) {
          addPath.push(num1 + i)
        }
        setMarkerPosition(num1)
        setTimeout(() => animateJumps(addPath), 100)
        break

      case "subtraction":
        if (num1 - num2 < 0) {
          setFeedback("Try again (cannot go below 0)")
          return
        }
        setCalculationFormula(`${num1} - ${num2} = ${num1 - num2}`)
        const subPath: number[] = [num1]
        for (let i = 1; i <= num2; i++) {
          subPath.push(num1 - i)
        }
        setMarkerPosition(num1)
        setTimeout(() => animateJumps(subPath), 100)
        break

      case "multiplication":
        const stepSize = Number.parseInt(multiplicationInputs.stepSize)
        const jumps = Number.parseInt(multiplicationInputs.jumps)
        if (isNaN(stepSize) || isNaN(jumps)) {
          setFeedback("Please enter valid step size and jumps")
          return
        }
        setCalculationFormula(`${stepSize} × ${jumps} = ${stepSize * jumps}`)
        const mulPath: number[] = [0]
        for (let i = 1; i <= jumps; i++) {
          const next = stepSize * i
          if (next > maxNumber) {
            setFeedback(`Result exceeds ${maxNumber}`)
            return
          }
          mulPath.push(next)
        }
        setMarkerPosition(0)
        setTimeout(() => animateJumps(mulPath), 100)
        break
    }
  }

  const handleComparisonAnswer = (symbol: string) => {
    const num1 = Number.parseInt(startNum)
    const num2 = Number.parseInt(secondNum)
    let correctSymbol = ""

    if (num1 < num2) correctSymbol = "<"
    else if (num1 > num2) correctSymbol = ">"
    else correctSymbol = "="

    setSelectedSymbol(symbol)

    if (symbol === correctSymbol) {
      setFeedback("Correct! ✓")
    } else {
      setFeedback("Try again")
    }
  }

  const handleDistanceAnswer = () => {
    const num1 = Number.parseInt(startNum)
    const num2 = Number.parseInt(secondNum)
    const correctDistance = Math.abs(num1 - num2)
    const userDist = Number.parseInt(userAnswer)

    if (userDist === correctDistance) {
      setFeedback("Correct! ✓")
    } else {
      setFeedback("Try again")
    }
  }

  return (
    <div className="h-screen w-full overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl h-full max-h-[90vh] flex flex-col gap-6 min-h-0">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-indigo-900 text-balance">Number Line Explorer</h1>
          <p className="text-indigo-600 mt-2">Learn numbers through visual exploration</p>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          {/* Control Panel */}
          <Card className="lg:w-80 p-6 space-y-4 overflow-y-auto bg-white/80 backdrop-blur">
            <div>
              <Label htmlFor="operation" className="text-base font-semibold">
                Operation
              </Label>
              <Select
                value={operation}
                onValueChange={(v) => {
                  setOperation(v as Operation)
                  resetVisualization()
                }}
              >
                <SelectTrigger id="operation" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compare">Compare</SelectItem>
                  <SelectItem value="distance">Distance</SelectItem>
                  <SelectItem value="addition">Addition</SelectItem>
                  <SelectItem value="subtraction">Subtraction</SelectItem>
                  <SelectItem value="multiplication">Multiplication</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {operation === "multiplication" ? (
              <>
                <div>
                  <Label htmlFor="stepSize" className="text-base font-semibold">
                    Step Size
                  </Label>
                  <Input
                    id="stepSize"
                    type="number"
                    min="0"
                    max={maxNumber}
                    value={multiplicationInputs.stepSize}
                    onChange={(e) => setMultiplicationInputs((prev) => ({ ...prev, stepSize: e.target.value }))}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="jumps" className="text-base font-semibold">
                    Number of Jumps
                  </Label>
                  <Input
                    id="jumps"
                    type="number"
                    min="0"
                    max={maxNumber}
                    value={multiplicationInputs.jumps}
                    onChange={(e) => setMultiplicationInputs((prev) => ({ ...prev, jumps: e.target.value }))}
                    className="mt-2"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label htmlFor="startNum" className="text-base font-semibold">
                    {operation === "compare" || operation === "distance" ? "First Number" : "Start Number"}
                  </Label>
                  <Input
                    id="startNum"
                    type="number"
                    min="0"
                    max={maxNumber}
                    value={startNum}
                    onChange={(e) => setStartNum(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="secondNum" className="text-base font-semibold">
                    Second Number
                  </Label>
                  <Input
                    id="secondNum"
                    type="number"
                    min="0"
                    max={maxNumber}
                    value={secondNum}
                    onChange={(e) => setSecondNum(e.target.value)}
                    className="mt-2"
                  />
                </div>
              </>
            )}

            <Button
              onClick={handleShowOnNumberLine}
              className="w-full bg-indigo-600 hover:bg-indigo-700"
              disabled={isAnimating}
            >
              Show on Number Line
            </Button>

            {/* Interactive Inputs */}
            {showInput && operation === "compare" && (
              <div className="space-y-3 pt-4 border-t">
                <Label className="text-base font-semibold">Choose the correct symbol:</Label>
                <div className="flex gap-2">
                  {comparisonSymbols.map((symbol) => (
                    <Button
                      key={symbol}
                      onClick={() => handleComparisonAnswer(symbol)}
                      variant={selectedSymbol === symbol ? "default" : "outline"}
                      className="flex-1 text-2xl h-14"
                    >
                      {symbol}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {showInput && operation === "distance" && (
              <div className="space-y-3 pt-4 border-t">
                <Label htmlFor="distanceAnswer" className="text-base font-semibold">
                  Enter the distance:
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="distanceAnswer"
                    type="number"
                    min="0"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="?"
                  />
                  <Button onClick={handleDistanceAnswer}>Check</Button>
                </div>
              </div>
            )}

            {/* Feedback */}
            {feedback && (
              <div
                className={`p-4 rounded-lg text-center font-semibold ${
                  feedback.includes("Correct") ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {feedback}
              </div>
            )}
          </Card>

          {/* Number Line Visualization */}
          <Card className="flex-1 p-8 bg-white/80 backdrop-blur flex flex-col justify-center">
            <div className="space-y-8">
              {/* Number Line */}
              <div
                ref={numberLineRef}
                className="relative h-32 cursor-pointer"
                onMouseMove={!isAnimating ? handleDrag : undefined}
              >
                {/* Main Line */}
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-indigo-600 -translate-y-1/2" />

                {/* Number Points */}
                {Array.from({ length: maxNumber + 1 }, (_, i) => i).map((num) => (
                  <div
                    key={num}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${getPositionFromNumber(num)}%` }}
                  >
                    {/* Point marker */}
                    <div
                      className={`w-3 h-3 rounded-full transition-all ${
                        highlightedPoints.includes(num) ? "bg-amber-500 w-5 h-5 ring-4 ring-amber-200" : "bg-indigo-600"
                      }`}
                    />
                    {/* Number label */}
                    <div
                      className={`absolute top-8 left-1/2 -translate-x-1/2 text-sm font-semibold ${
                        highlightedPoints.includes(num) ? "text-amber-700 text-lg" : "text-indigo-900"
                      }`}
                    >
                      {num}
                    </div>
                  </div>
                ))}

                {/* Draggable Marker */}
                {markerPosition !== null && (
                  <div
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
                    style={{ left: `${getPositionFromNumber(markerPosition)}%` }}
                  >
                    <div className="w-6 h-6 bg-red-500 rounded-full ring-4 ring-red-200 shadow-lg" />
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-500 text-white px-3 py-1 rounded-lg text-lg font-bold whitespace-nowrap">
                      {markerPosition}
                    </div>
                  </div>
                )}

                {jumpPath.length > 1 && numberLineRef.current && (
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    style={{ overflow: "visible" }}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <marker
                        id="arrowhead"
                        markerWidth="10"
                        markerHeight="10"
                        refX="9"
                        refY="3"
                        orient="auto"
                        markerUnits="strokeWidth"
                      >
                        <polygon points="0 0, 10 3, 0 6" fill="#10b981" />
                      </marker>
                    </defs>
                    {jumpPath.slice(0, currentJumpIndex + 1).map((_, idx) => {
                      if (idx === 0) return null
                      const start = jumpPath[idx - 1]
                      const end = jumpPath[idx]
                      const startPos = getPositionFromNumber(start)
                      const endPos = getPositionFromNumber(end)
                      const isActive = idx === currentJumpIndex
                      const jumpSize = Math.abs(end - start)

                      // Calculate pixel positions
                      const containerWidth = numberLineRef.current?.offsetWidth || 1000
                      const containerHeight = numberLineRef.current?.offsetHeight || 128
                      const startX = (startPos / 100) * containerWidth
                      const endX = (endPos / 100) * containerWidth
                      const lineY = containerHeight / 2

                      // Calculate arc control point (upward curve)
                      const midX = (startX + endX) / 2
                      const arcHeight = Math.min(Math.abs(endX - startX) * 0.5, 60)
                      const controlY = lineY - arcHeight

                      // Create quadratic bezier curve path
                      const pathD = `M ${startX} ${lineY} Q ${midX} ${controlY} ${endX} ${lineY}`

                      // Get operation symbol
                      let operationSymbol = ""
                      if (operation === "addition") operationSymbol = "+"
                      else if (operation === "subtraction") operationSymbol = "-"
                      else if (operation === "multiplication") operationSymbol = "+"

                      return (
                        <g key={`jump-${idx}`} opacity={isActive ? 1 : 0.5}>
                          {/* Curved arc path */}
                          <path
                            d={pathD}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth={isActive ? "3" : "2"}
                            markerEnd="url(#arrowhead)"
                          />
                          {/* Label on the arc */}
                          <text
                            x={midX}
                            y={controlY - 8}
                            textAnchor="middle"
                            className="fill-emerald-700 font-bold"
                            style={{ fontSize: "16px" }}
                          >
                            {operationSymbol}
                            {jumpSize}
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                )}

                {/* Distance Bracket */}
                {bracketPoints && (
                  <div
                    className="absolute"
                    style={{
                      left: `${getPositionFromNumber(bracketPoints[0])}%`,
                      width: `${getPositionFromNumber(bracketPoints[1]) - getPositionFromNumber(bracketPoints[0])}%`,
                      top: "-30%",
                      height: "160%",
                    }}
                  >
                    <svg className="w-full h-full" style={{ overflow: "visible" }}>
                      <path
                        d={`M 0 20 L 0 10 L 100% 10 L 100% 20`}
                        fill="none"
                        stroke="#8b5cf6"
                        strokeWidth="2"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-2 bg-purple-600 text-white px-3 py-1 rounded text-sm font-bold">
                      {Math.abs(bracketPoints[1] - bracketPoints[0])} units
                    </div>
                  </div>
                )}
              </div>

              {calculationFormula && (
                <div className="text-center">
                  <div className="inline-block bg-indigo-100 px-6 py-3 rounded-lg">
                    <p className="text-2xl font-bold text-indigo-900">{calculationFormula}</p>
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div className="text-center text-sm text-muted-foreground">
                {!isAnimating && "Drag along the number line to explore • Choose an operation to begin"}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
