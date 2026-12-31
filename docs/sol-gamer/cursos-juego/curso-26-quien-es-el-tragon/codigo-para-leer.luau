--!strict
-- Vive en el SERVIDOR. Elige al Tragón y se lo dice solo a esa persona.
local Players = game:GetService("Players")
local avisar = Instance.new("RemoteEvent")
avisar.Name = "TuPapel"
avisar.Parent = game:GetService("ReplicatedStorage")
local tragon: Player? = nil
local function repartir()
	local gente = Players:GetPlayers()
	if #gente < 3 then return end
	tragon = gente[math.random(#gente)]
	for _, persona in gente do
		avisar:FireClient(persona, if persona == tragon then "tragon" else "tripulacion")
	end
end
Players.PlayerRemoving:Connect(function(persona)
	if persona == tragon then task.defer(repartir) end
end)
task.wait(10)
repartir()
