import argparse
from colorama import init, Fore, Style
from src.config import INPUT_DIR, BLACKLIST_PATH, OUTPUT_DIR
from src.processor import process_files
from src.reporter import generate_reports

def main():
    init(autoreset=True)
    
    parser = argparse.ArgumentParser(description="ColLeads Optimizer CLI")
    parser.add_argument('brand', choices=['colombia-gh', 'colombia-fv', 'mexico-gh'], help='Marca a procesar')
    args = parser.parse_args()
    
    brand_mapping = {
        'colombia-gh': ('CO', 'Green Holds Colombia'),
        'colombia-fv': ('CO', 'Flora Vap Colombia'),
        'mexico-gh': ('MX', 'Green Holds México')
    }
    
    country_code, campaign_name = brand_mapping[args.brand]
    print(f"{Fore.CYAN}Iniciando procesamiento para: {campaign_name} ({country_code}){Style.RESET_ALL}")
    
    valid, discarded, metrics = process_files(INPUT_DIR, BLACKLIST_PATH, country_code, campaign_name)
    
    source_files = [m['Nombre Archivo'] for m in metrics]
    
    generate_reports(valid, discarded, metrics, OUTPUT_DIR, campaign_name, source_files)
    
    print(f"{Fore.GREEN}Procesamiento completado exitosamente.{Style.RESET_ALL}")
    print(f"Total Válidos: {len(valid)}")
    print(f"Total Descartados: {len(discarded)}")
    print(f"Reportes generados en: {OUTPUT_DIR}")

if __name__ == '__main__':
    main()
