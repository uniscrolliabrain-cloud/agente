--!strict
-- ESTE CÓDIGO TIENE UN FALLO A PROPÓSITO. ¿Dónde está?
local Workspace = game:GetService("Workspace")
local puntos: { [Player]: number } = {}
local moneda = Instance.new("Part")
moneda.Shape = Enum.PartType.Ball
moneda.Size, moneda.Position, moneda.Anchored = Vector3.new(3, 3, 3), Vector3.new(0, 3, 15), true
moneda.CanCollide = false
moneda.Parent = Workspace
moneda.Touched:Connect(function(parte)
	local cuerpo = parte.Parent
	local jugador = cuerpo and game:GetService("Players"):GetPlayerFromCharacter(cuerpo :: Model)
	if not jugador then return end
	puntos[jugador] = (puntos[jugador] or 0) + 1
	print("Puntos:", puntos[jugador])
	task.wait(0.2)
	moneda:Destroy()
end)
