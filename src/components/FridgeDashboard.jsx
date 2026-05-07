import React, { useState, useEffect } from "react";
import { 
  Refrigerator, Utensils, CheckCircle, Loader2, 
  Pen, Save, X, Trash2, Plus 
} from "lucide-react";
import api from "../api";

const FridgeDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState({ stock: true, recipe: false });
  const [userGoal, setUserGoal] = useState("High Protein");

  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [pendingUpdates, setPendingUpdates] = useState({});

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const { data } = await api.get("/inventories");
      setInventory(data);
    } catch (err) {
      console.error("Failed to load inventory");
    } finally {
      setLoading((prev) => ({ ...prev, stock: false }));
    }
  };

  const startEditing = () => {
    const initialData = {};
    inventory.forEach((item) => {
      initialData[item.id] = { ...item };
    });
    setPendingUpdates(initialData);
    setIsEditing(true);
  };

  const addNewItemRow = () => {
    const tempId = `new-${Date.now()}`;
    setPendingUpdates((prev) => ({
      [tempId]: {
        item_name: "",
        current_quantity: 1,
        unit: "pcs",
      },
      ...prev, // Puts new item at the top
    }));
  };

  const handleFieldChange = (id, field, value) => {
    setPendingUpdates((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: field === "current_quantity" ? parseFloat(value) || 0 : value,
      },
    }));
  };

  const saveAllChanges = async () => {
    const allItems = Object.values(pendingUpdates);
    const updates = allItems.filter(item => typeof item.id === 'number');
    const creations = allItems.filter(item => !item.id || typeof item.id === 'string');

    try {
      setLoading((prev) => ({ ...prev, stock: true }));
      
      // PATCH for existing (overwrites qty), POST for new items
      if (updates.length > 0) await api.patch("/inventories", updates);
      if (creations.length > 0) await api.post("/inventories", creations);

      setIsEditing(false);
      setPendingUpdates({});
      await fetchStock();
    } catch (err) {
      alert("Error saving changes.");
    } finally {
      setLoading((prev) => ({ ...prev, stock: false }));
    }
  };

  const deleteItem = async (id) => {
    if (typeof id === "string" && id.startsWith("new-")) {
      const newPending = { ...pendingUpdates };
      delete newPending[id];
      setPendingUpdates(newPending);
      return;
    }

    if (!window.confirm("Delete this item?")) return;
    try {
      await api.delete("/inventories", { data: [id] });
      await fetchStock();
      const newPending = { ...pendingUpdates };
      delete newPending[id];
      setPendingUpdates(newPending);
    } catch (err) {
      alert("Delete failed.");
    }
  };

  const generateAIRecipe = async () => {
    setLoading((prev) => ({ ...prev, recipe: true }));
    try {
      const { data } = await api.post(`/inventories/recommendations?user_goal=${userGoal}`);
      setRecipe(data.meals[0]); 
    } catch (err) {
      alert("Make sure your fridge isn't empty!");
    } finally {
      setLoading((prev) => ({ ...prev, recipe: false }));
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen font-sans">
      {/* Page Header */}
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Inventory & AI Chef</h1>
          <p className="text-gray-500">Live stock from your Smart Fridge</p>
        </div>

        <div className="flex flex-col gap-1 items-end">
          <label className="text-[10px] font-bold uppercase text-gray-400">Dietary Goal</label>
          <div className="flex gap-2">
            <input
              value={userGoal}
              onChange={(e) => setUserGoal(e.target.value)}
              className="border p-2 rounded-lg text-sm bg-white shadow-sm outline-none focus:border-blue-500"
            />
            <button onClick={generateAIRecipe} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold">Ask AI</button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* --- SECTION 1: LIVE INVENTORY --- */}
        <section className="md:col-span-5 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[650px] overflow-hidden">
          
          {/* Section Header with Alignment Fix */}
          <div className="p-6 pb-4 flex items-start justify-between border-b border-gray-50 gap-4">
            <div className="flex gap-2 pt-1">
              <Refrigerator className="w-5 h-5 text-blue-500 shrink-0" />
              <h2 className="text-xl font-bold leading-tight text-gray-800">Current Stock</h2>
            </div>

            <div className="flex gap-2 items-center">
              {isEditing ? (
                <>
                  <button onClick={addNewItemRow} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 whitespace-nowrap">
                    <Plus size={14} /> Add
                  </button>
                  <button onClick={saveAllChanges} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 whitespace-nowrap">
                    <Save size={14} /> Save
                  </button>
                  <button onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-red-500 p-1">
                    <X size={20} />
                  </button>
                </>
              ) : (
                <button onClick={startEditing} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-all whitespace-nowrap">
                  <Pen size={14} /> Edit
                </button>
              )}
            </div>
          </div>

          <div>
            {isEditing && (
              <p className="text-[10px] text-gray-400 font-medium mt-2 ml-7 text-left italic">
                New/Updated Items Will Appear At The Bottom After Saving
              </p>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {loading.stock && !isEditing ? (
              <Loader2 className="animate-spin mx-auto text-blue-200 mt-10" />
            ) : isEditing ? (
              Object.entries(pendingUpdates).map(([id, item]) => (
                <div key={id} className="p-4 rounded-xl border border-blue-200 bg-blue-50/30 space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Item Name</label>
                      <input
                        className="w-full font-bold text-gray-700 bg-white border border-gray-200 rounded-lg p-2 text-sm outline-none focus:border-blue-500"
                        value={item.item_name}
                        placeholder="Item name..."
                        autoFocus={id.toString().startsWith('new-')}
                        onChange={(e) => handleFieldChange(id, "item_name", e.target.value)}
                      />
                    </div>
                    <button onClick={() => deleteItem(id)} className="mt-6 p-1 text-red-400 hover:text-red-600">
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold uppercase text-gray-400 mb-1">Quantity</label>
                      <input
                        type="number"
                        className="w-full text-sm border border-gray-200 rounded-lg p-2 bg-white outline-none"
                        value={item.current_quantity}
                        onChange={(e) => handleFieldChange(id, "current_quantity", e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold uppercase text-gray-400 mb-1">Unit</label>
                      <select
                        className="w-full text-sm border border-gray-200 rounded-lg p-2 bg-white outline-none"
                        value={item.unit}
                        onChange={(e) => handleFieldChange(id, "unit", e.target.value)}
                      >
                        <option value="pcs">pcs</option>
                        <option value="kg">kg</option>
                        <option value="ml">ml</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              inventory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-50 bg-white hover:border-blue-100 transition-all">
                  <div>
                    <p className="font-semibold text-gray-700">{item.item_name}</p>
                    <p className="text-xs text-gray-400">{item.current_quantity} {item.unit}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold ${item.current_quantity < 1 ? "text-red-500" : "text-green-500"}`}>
                      {item.current_quantity < 1 ? "Restock" : "In Stock"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* --- SECTION 2: AI RECIPE SUGGESTION --- */}
        <section className="md:col-span-7 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-xl shadow-lg text-white flex flex-col h-[650px] overflow-hidden">
          <div className="p-6 pb-4 bg-indigo-600/50 backdrop-blur-md border-b border-white/10">
            <div className="flex items-center gap-2">
              <Utensils className="w-5 h-5 text-yellow-300" />
              <h2 className="text-xl font-semibold">AI Suggestion</h2>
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
                <p className="text-[10px] uppercase font-bold mb-2">Est. Calories: {recipe.calories} kcal</p>
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-indigo-50">{recipe.instructions}</p>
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
            ) : (
              <div className="flex items-center justify-center h-full text-center">
                <p className="italic text-indigo-200">Click "Ask AI" to generate a recipe.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default FridgeDashboard;
