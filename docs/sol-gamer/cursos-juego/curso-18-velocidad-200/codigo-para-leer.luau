--!strict
local Players = game:GetService("Players")
local VELOCIDAD = 24 -- lo normal en Roblox es 16
local SALTO = 7.2 -- lo normal es 7.2
local function prepararPersonaje(personaje: Model)
	local humanoide = personaje:WaitForChild("Humanoid") :: Humanoid
	humanoide.WalkSpeed = VELOCIDAD
	humanoide.UseJumpPower = false
	humanoide.JumpHeight = SALTO
	print("Corre a", VELOCIDAD, "y salta", SALTO)
end
Players.PlayerAdded:Connect(function(jugador)
	jugador.CharacterAdded:Connect(prepararPersonaje)
end)
