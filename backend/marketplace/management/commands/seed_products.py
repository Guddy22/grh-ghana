from django.core.management.base import BaseCommand
from marketplace.models import Product
CATALOG=[
("beat-midnight-drive","Midnight Drive beat licence","Beats",525,"Moody trap-soul instrumental with stems available for the Premium licence.","https://images.pexels.com/photos/36936571/pexels-photo-36936571.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","Bestseller","Mensah Beats (Kumasi)",["24-bit WAV + MP3 master","Full tracked-out stems","Commercial streaming licence"]),
("pkg-launch","Single launch package","Artist packages",7200,"Mix, master, cover artwork and a short promo clip, delivered with a fixed timeline.","/images/IMG_3736.jpg","Popular","Accra Studio Collective",["Full stereo mix & master","3000x3000px cover artwork","15s vertical promo visual"]),
("art-cover-set","Album cover artwork","Artwork",3300,"Original cover design with two revisions, print-ready and digital files.","/images/IMG_3770.jpg",None,"Ada Kwarteng (Accra)",["Front & back cover art","2 revision rounds","Streaming & print-ready exports"]),
("merch-tee","Reserve Signature tee","Merchandise",420,"Heavyweight cotton tee with an original Game Reserve print by our in-house designers.","/images/IMG_3772.jpg","New","Game Reserve Apparel",["280gsm combed cotton tee","Screen-printed in Accra","Nationwide delivery available"]),
("digital-sample-pack","Afro percussion sample pack","Digital",630,"Over 300 royalty-free percussion one-shots and loops recorded in a live studio.","https://images.pexels.com/photos/6862364/pexels-photo-6862364.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",None,"Lumen & Accra Rhythm Lab",["320+ royalty-free WAV files","Talking drum, djembe & shakers","Instant digital download"]),
("beat-golden-hour","Golden Hour beat licence","Beats",750,"Uplifting Afrobeats instrumental with a full stem pack for commercial releases.","https://images.pexels.com/photos/32215665/pexels-photo-32215665.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",None,"Mensah Beats (Kumasi)",["24-bit WAV + MP3 master","Separated drum & melody stems","Unlimited digital streams"]),
("pkg-video","Music video package","Artist packages",18000,"Concept development, a one-day shoot, edit and colour grade, with agreed deliverables.","/images/IMG_3767.jpg",None,"Samuel Okoro Visuals",["Creative treatment & storyboard","1-day 4K cinema shoot","Full edit, colour grade & social cutdowns"]),
("digital-presets","Photo colour presets","Digital",270,"A set of colour grading presets built from our photographers’ live shoots.","https://images.pexels.com/photos/16135656/pexels-photo-16135656.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",None,"Efua Boateng Studio",["18 Lightroom XMP & DNG presets","Skin-tone balanced for studio & street","Installation guide"]),
]
class Command(BaseCommand):
    help="Create or update the original Game Reserve Hub catalogue in PostgreSQL."
    def handle(self,*args,**options):
        for row in CATALOG:
            key,name,category,price,summary,image,badge,creator,deliverables=row
            Product.objects.update_or_create(id=key,defaults={"name":name,"category":category,"price_ghs":price,
              "summary":summary,"image_url":image,"badge":badge,"creator_name":creator,"deliverables":deliverables,"is_active":True})
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(CATALOG)} catalogue products."))
