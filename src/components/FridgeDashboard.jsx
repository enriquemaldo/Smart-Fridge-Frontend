import React, { useState, useEffect } from "react";
import { Refrigerator, Utensils, CheckCircle, Loader2, Target } from "lucide-react";
import api from "../api"; // Your Axios instance with the JWT header

const FridgeDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState({ stock: true, recipe: false });
  const [userGoal, setUserGoal] = useState("High Protein");

  // 1. Fetch Real Stock from GET /inventories
  const fetchStock = async () => {
    try {
      const { data } = await api.get("/inventories");
      setInventory(data);
    } catch (err) {
      console.error("Failed to load inventory");
    } finally {
      setLoading(prev => ({ ...prev, stock: false }));
    }
  };

  // 2. Generate Real Recipe from POST /inventories/recommendations
  const generateAIRecipe = async () => {
    setLoading(prev => ({ ...prev, recipe: true }));
    try {
      // Passes current_user_id (via JWT) and user_goal (Query Param)
      const { data } = await api.post(`/inventories/recommendations?user_goal=${userGoal}`);
      // Mapping Gemini AI result (dish_name, etc.) to your UI structure
      setRecipe(data.meals[0]); 
    } catch (err) {
      alert("Make sure your fridge isn't empty!");
    } finally {
      setLoading(prev => ({ ...prev, recipe: false }));
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen font-sans">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Inventory & AI Chef</h1>
          <p className="text-gray-500">Live stock from your Smart Fridge</p>
        </div>
        
        {/* Goal Input Integration */}
        <div className="flex flex-col gap-1 items-end">
          <label className="text-[10px] font-bold uppercase text-gray-400">Dietary Goal</label>
          <div className="flex gap-2">
            <input 
              value={userGoal} 
              onChange={(e) => setUserGoal(e.target.value)}
              className="border p-2 rounded-lg text-sm bg-white shadow-sm"
              placeholder="e.g. Muscle gain"
            />
            <button onClick={generateAIRecipe} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold">
              Ask AI
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* --- SECTION 1: LIVE INVENTORY --- */}
        <section className="md:col-span-5 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[600px] overflow-hidden">
          <div className="p-6 pb-4 flex items-center justify-between border-b border-gray-50">
            <h2 className="text-xl font-semibold flex items-center gap-2 text-gray-800">
              <Refrigerator className="w-5 h-5 text-blue-500" /> Current Stock
            </h2>
            <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-bold uppercase">
              {inventory.length} Items
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {loading.stock ? (
              <Loader2 className="animate-spin mx-auto text-blue-200 mt-10" />
            ) : inventory.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-50 bg-white hover:border-blue-100 transition-all">
                <div>
                  <p className="font-semibold text-gray-700">{item.item_name}</p>
                  <p className="text-xs text-gray-400">{item.current_quantity} {item.unit}</p>
                </div>
                <div className="text-right">
                   {/* Simplified status logic based on quantity */}
                   <span className={`text-xs font-bold ${item.current_quantity < 1 ? "text-red-500" : "text-green-500"}`}>
                    {item.current_quantity < 1 ? "Restock" : "In Stock"}
                   </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* --- SECTION 2: AI RECIPE SUGGESTION --- */}
        <section className="md:col-span-7 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-xl shadow-lg text-white flex flex-col h-[600px] overflow-hidden">
          <div className="p-6 pb-4 bg-indigo-600/50 backdrop-blur-md border-b border-white/10">
            <div className="flex items-center gap-2">
              <Utensils className="w-5 h-5 text-yellow-300" />
              <h2 className="text-xl font-semibold">AI Suggestion {recipe ? `- ${userGoal}` : ""}</h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {loading.recipe ? (
               <div className="flex flex-col items-center justify-center h-full opacity-50">
                  <Loader2 className="animate-spin w-10 h-10 mb-2" />
                  <p>Chef Gemini is cooking up ideas...</p>
               </div>
            ) : recipe ? (
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-5 border border-white/20">
                <h3 className="text-2xl font-bold mb-4 text-yellow-300">{recipe.dish_name}</h3>
                <div className="bg-white/5 p-2 rounded text-center mb-6">
                   <p className="text-[10px] text-indigo-200 uppercase font-bold tracking-widest">Est. Calories</p>
                   <p className="text-lg font-mono">{recipe.calories} kcal</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] uppercase text-yellow-300 font-bold tracking-widest mb-2">Instructions</p>
                    <p className="text-sm leading-relaxed text-indigo-50">{recipe.instructions}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-yellow-300 font-bold tracking-widest mb-2">Ingredients to Use</p>
                    <ul className="text-xs space-y-1">
                      {recipe.ingredients_with_measurements.map((ing, i) => (
                        <li key={i} className="flex justify-between border-b border-white/10 pb-1">
                          <span>{ing.item}</span>
                          <span className="font-bold">{ing.amount}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-center">
                 <p className="italic text-indigo-200">Click "Ask AI" to generate a recipe based on your stock.</p>
              </div>
            )}
          </div>

          {recipe && (
            <div className="p-4 bg-indigo-700/50 backdrop-blur-md border-t border-white/10">
              <button className="w-full bg-white text-blue-700 py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-yellow-400">
                I cooked this! <CheckCircle className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default FridgeDashboard;
