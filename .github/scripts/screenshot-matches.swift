import Foundation
import Vision

// Confirma o conteúdo visível antes de guardar a captura em resolução nativa.
let file = URL(fileURLWithPath: CommandLine.arguments[1])
let pattern = CommandLine.arguments[2]
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.recognitionLanguages = ["pt-BR"]
try VNImageRequestHandler(url: file).perform([request])
let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
let found = lines.contains { $0.range(of: pattern, options: [.regularExpression, .caseInsensitive]) != nil }
exit(found ? 0 : 1)
