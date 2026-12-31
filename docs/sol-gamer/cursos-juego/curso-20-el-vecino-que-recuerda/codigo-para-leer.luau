--!strict
local Workspace = game:GetService("Workspace")
type Momento = "desconocido" | "encargo" | "amigo"
local momentos: { [Player]: Momento } = {}
local frases: { [Momento]: string } = {
	desconocido = "No te conozco. Pero si ves un loro, tráelo.",
	encargo = "¿Y mi loro? Ya, ya. Sin prisa.",
	amigo = "¡Hombre, tú! Pasa, que hay secretos frescos.",
}
local vecino = Instance.new("Part")
vecino.Size, vecino.Position, vecino.Anchored = Vector3.new(3, 6, 3), Vector3.new(10, 3, 0), true
vecino.Parent = Workspace
local hablar = Instance.new("ProximityPrompt")
hablar.ActionText = "Hablar"
hablar.Parent = vecino
hablar.Triggered:Connect(function(jugador)
	local momento: Momento = momentos[jugador] or "desconocido"
	print(frases[momento])
	if momento == "desconocido" then momentos[jugador] = "encargo" end
end)
game:GetService("Players").PlayerRemoving:Connect(function(jugador)
	momentos[jugador] = nil
end)
