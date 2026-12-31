--!strict
local Workspace = game:GetService("Workspace")
local SEGUNDOS = 10 -- este número lo toca Sol
local ocupado = false
local boton = Instance.new("Part")
boton.Size = Vector3.new(6, 1, 6)
boton.Position = Vector3.new(0, 1, -20)
boton.Anchored = true
boton.Color = Color3.fromRGB(255, 60, 60)
boton.Parent = Workspace
local function sacarDragon(color: Color3)
	local dragon = Instance.new("Part")
	dragon.Size = Vector3.new(6, 6, 18)
	dragon.Color = color
	dragon.Position = boton.Position + Vector3.new(0, 30, 0)
	dragon.Parent = Workspace
	task.wait(SEGUNDOS)
	dragon:Destroy()
end
boton.Touched:Connect(function(parte)
	local cuerpo = parte.Parent
	if ocupado or not cuerpo or not cuerpo:FindFirstChildOfClass("Humanoid") then return end
	ocupado = true
	sacarDragon(Color3.fromRGB(80, 200, 120))
	ocupado = false
end)
