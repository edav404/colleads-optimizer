import pandas as pd
from pathlib import Path
from colorama import Fore, Style
from .cleaner import sanitize_phone
from .config import PHONE_KEYWORDS, REASON_DUPLICATE, REASON_BLACKLISTED, REASON_INVALID_STRUCTURE

def _find_phone_column(columns: list) -> str:
    for col in columns:
        col_str = str(col).lower()
        if any(keyword in col_str for keyword in PHONE_KEYWORDS):
            return col
    return columns[0] if len(columns) > 0 else None

def process_files(
    input_dir: Path,
    blacklist_path: Path | None,
    country_code: str,
    campaign_name: str
) -> tuple[list[dict], list[dict], list[dict]]:
    """
    Retorna:
    - valid_records: lista de dicts {telefono_limpio}
    - discarded_records: lista de dicts {telefono_original, archivo_origen, motivo_descarte}
    - metrics_per_file: lista de dicts con las columnas de §2.1
    """
    
    # Load blacklist
    blacklist = set()
    if blacklist_path and blacklist_path.exists():
        try:
            bl_df = pd.read_csv(blacklist_path)
            if not bl_df.empty:
                bl_col = _find_phone_column(bl_df.columns.tolist())
                if bl_col:
                    for val in bl_df[bl_col].dropna():
                        cleaned, _ = sanitize_phone(str(val), country_code)
                        if cleaned:
                            blacklist.add(cleaned)
        except Exception as e:
            print(f"{Fore.RED}Error loading blacklist: {e}{Style.RESET_ALL}")
            
    valid_records = []
    discarded_records = []
    metrics_per_file = []
    seen_numbers = set()
    
    if not input_dir.exists():
        print(f"{Fore.RED}Input directory does not exist: {input_dir}{Style.RESET_ALL}")
        return valid_records, discarded_records, metrics_per_file
        
    for file_path in input_dir.iterdir():
        if not file_path.is_file() or file_path.name.startswith('~$'):
            continue
            
        ext = file_path.suffix.lower()
        if ext not in ['.csv', '.xlsx', '.xls']:
            continue
            
        try:
            if ext == '.csv':
                dfs = {'Sheet1': pd.read_csv(file_path, dtype=str)}
            else:
                dfs = pd.read_excel(file_path, sheet_name=None, dtype=str)
        except Exception as e:
            print(f"{Fore.RED}Error reading file {file_path.name}: {e}{Style.RESET_ALL}")
            continue
            
        file_metrics = {
            'Nombre Archivo': file_path.name,
            'Filas Leídas': 0,
            'Válidos': 0,
            'Descartados Estructura': 0,
            'Duplicados': 0,
            'Excluidos Lista Negra': 0
        }
        
        for sheet_name, df in dfs.items():
            if df.empty:
                continue
                
            file_metrics['Filas Leídas'] += len(df)
            phone_col = _find_phone_column(df.columns.tolist())
            if not phone_col:
                # Discard all as structure invalid if no columns
                for _ in range(len(df)):
                    discarded_records.append({
                        'telefono_original': '',
                        'archivo_origen': file_path.name,
                        'motivo_descarte': REASON_INVALID_STRUCTURE
                    })
                    file_metrics['Descartados Estructura'] += 1
                continue
                
            for raw_val in df[phone_col]:
                if pd.isna(raw_val):
                    discarded_records.append({
                        'telefono_original': '',
                        'archivo_origen': file_path.name,
                        'motivo_descarte': REASON_INVALID_STRUCTURE
                    })
                    file_metrics['Descartados Estructura'] += 1
                    continue
                    
                cleaned, reason = sanitize_phone(str(raw_val), country_code)
                
                if cleaned is None:
                    discarded_records.append({
                        'telefono_original': str(raw_val),
                        'archivo_origen': file_path.name,
                        'motivo_descarte': reason
                    })
                    file_metrics['Descartados Estructura'] += 1
                elif cleaned in seen_numbers:
                    discarded_records.append({
                        'telefono_original': str(raw_val),
                        'archivo_origen': file_path.name,
                        'motivo_descarte': REASON_DUPLICATE
                    })
                    file_metrics['Duplicados'] += 1
                elif cleaned in blacklist:
                    discarded_records.append({
                        'telefono_original': str(raw_val),
                        'archivo_origen': file_path.name,
                        'motivo_descarte': REASON_BLACKLISTED
                    })
                    file_metrics['Excluidos Lista Negra'] += 1
                else:
                    seen_numbers.add(cleaned)
                    valid_records.append({'telefono_limpio': cleaned})
                    file_metrics['Válidos'] += 1
                    
        metrics_per_file.append(file_metrics)
        
    return valid_records, discarded_records, metrics_per_file
