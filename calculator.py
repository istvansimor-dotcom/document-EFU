# EFU Calculator Module

# Bio-physical constants
EFU_E_BASE = 876  # kWh/year
WATER_CONV = 2.5  # kWh/m³
FOOD_CONV = 0.001162  # kWh/kcal
ENERGY_CONV = 1.0  # kWh/kWh

def convert_to_efu(category, quantity):
    """
    Convert physical units to EFU values.
    """
    if category == 'Energia':
        kwh = quantity * ENERGY_CONV
    elif category == 'Víz':
        kwh = quantity * WATER_CONV
    elif category == 'Élelmiszer':
        kwh = quantity * FOOD_CONV
    else:
        kwh = 0
    efu_value = kwh / EFU_E_BASE
    return efu_value

def calculate_ume(useful_efu, total_efu):
    """
    Calculate Useful Metabolic Energy (UME) in percentage.
    UME = (Useful_EFU / Total_EFU) * 100
    """
    if total_efu == 0:
        return 0
    return (useful_efu / total_efu) * 100

def calculate_mroi(delta_useful_efu, invested_efu_e):
    """
    Calculate Metabolic Return on Investment (MROI).
    MROI = Delta_Useful_EFU / Invested_EFU_E
    """
    if invested_efu_e == 0:
        return 0
    return delta_useful_efu / invested_efu_e

def calculate_useful_efu(inputs):
    """
    Calculate Useful EFU from inputs: Food is considered useful output.
    """
    useful = 0
    for inp in inputs:
        if inp['category'] == 'Élelmiszer':
            useful += convert_to_efu(inp['category'], inp['quantity'])
    return useful