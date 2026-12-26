#!/usr/bin/env python3
"""Build Iron Streets Android APK with an offline WebView shell.
Requires Python 3 and cryptography. Keep signing credentials outside this project.
"""
from pathlib import Path
import struct, zipfile, getpass, os, shutil, tempfile, hashlib
from cryptography.hazmat.primitives.serialization import pkcs12, Encoding, PublicFormat
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import hashes

HERE = Path(__file__).resolve().parent
TEMPLATE = HERE/'shell.zip'
PIN = '1ffba8cfa4a5c203a9c1de62fe7b0d5c254ce822f891e6f9fe1713dcb39f7bd5'
VERSION = os.getenv('IRON_VERSION','4.4.2')
VERSION_CODE = int(os.getenv('IRON_VERSION_CODE','442'))
if not __debug__: raise SystemExit('Verification requires normal Python mode.')
if not VERSION or any(x not in '0123456789.' for x in VERSION): raise SystemExit('Invalid version')
if not 440<=VERSION_CODE<=2100000000 or (VERSION_CODE==440 and VERSION!='4.4.0'):
    raise SystemExit('Choose a version code above 440 for updates.')
OUTPUT = HERE/f'Iron-Streets-{VERSION}-signed.apk'
HTML = HERE/'www/index.html'
KEYSTORE = Path(os.getenv('IRON_KEYSTORE','')).expanduser().resolve()
def credentials():
    if not KEYSTORE.is_file() or KEYSTORE.is_relative_to(HERE/'www'):
        raise SystemExit('Set IRON_KEYSTORE to the private .p12 file outside www/.')
    path=os.getenv('IRON_PASSWORD_FILE')
    password=Path(path).read_bytes().strip() if path else getpass.getpass('Keystore password: ').encode()
    try:
        key,cert,_=pkcs12.load_key_and_certificates(KEYSTORE.read_bytes(),password)
    except ValueError:
        raise SystemExit('Unable to unlock signing key.')
    if not key or not cert or cert.fingerprint(hashes.SHA256()).hex()!=PIN or key.public_key()!=cert.public_key():
        raise SystemExit('Wrong signing identity. Build stopped.')
    return key,cert
PACKAGE = 'com.ren.ironstreets.neon440'
ACTIVITY = 'com.ren.ironstreets.downtownpreview.GameActivity'
LABEL = 'Iron Streets 4.4'



def u16(buf, pos): return struct.unpack_from('<H', buf, pos)[0]
def u32(buf, pos): return struct.unpack_from('<I', buf, pos)[0]
def put32(buf, pos, v): struct.pack_into('<I', buf, pos, v)


def parse_string_pool(blob):
    typ, hdr_size, chunk_size = struct.unpack_from('<HHI', blob, 8)
    assert typ == 1 and hdr_size == 28
    pool_start = 8
    count, styles, flags, strings_start, style_start = struct.unpack_from('<IIIII',blob,pool_start+8)
    assert styles == 0 and not flags & 0x100, (styles,flags)
    off_start = pool_start + hdr_size
    strings=[]
    for i in range(count):
        offset=u32(blob,off_start+4*i)
        start=pool_start+strings_start+offset
        length=u16(blob,start)
        pos=start+2
        if length & 0x8000:
            length=((length&0x7fff)<<16)|u16(blob,pos)
            pos+=2
        strings.append(blob[pos:pos+2*length].decode('utf-16le'))
    return {"strings":strings,"off_start":off_start,"chunk_size":chunk_size,"pool_start":pool_start}


def encode_pool(strings):
    count=len(strings); header_size=28; start=header_size+count*4
    offs=[]; payload=bytearray()
    for s in strings:
        offs.append(len(payload))
        b=s.encode('utf-16le'); length=len(b)//2
        if length>=0x8000:
            payload+=struct.pack('<HH', 0x8000|(length>>16), length&0xffff)
        else: payload+=struct.pack('<H',length)
        payload+=b+b'\0\0'
    payload+=b'\0'*((-len(payload))%4)
    size=start+len(payload)
    ret=bytearray(struct.pack('<HHI',1,header_size,size)+struct.pack('<IIIII',count,0,0,start,0))
    for o in offs: ret+=struct.pack('<I',o)
    ret+=payload
    assert len(ret)==size
    return ret


def patch_manifest(src):
    buf=bytearray(src)
    assert u16(buf,0)==3 and u32(buf,4)==len(buf)
    info=parse_string_pool(buf)
    pool_start=info['pool_start']; old_end=pool_start+info['chunk_size']
    values=list(info['strings'])
    must=['com.ren.ironstreets.downtownpreview','Iron Streets Preview','3.6.5 Orion Ricochet Test','.GameActivity']
    assert all(v in values for v in must), 'Template changed or is not the expected shell'
    for old,new in [('com.ren.ironstreets.downtownpreview',PACKAGE),
                    ('Iron Streets Preview',LABEL),
                    ('3.6.5 Orion Ricochet Test',VERSION),
                    ('.GameActivity',ACTIVITY)]:
        values[values.index(old)]=new
    out=bytearray(buf[:pool_start]+encode_pool(values)+buf[old_end:]); put32(out,4,len(out))
    # Set the Android versionCode.
    pool=parse_string_pool(out); strs=pool['strings']
    pos=8+pool['chunk_size']
    while pos+8<len(out):
        chunk_type, _, chunk_len=struct.unpack_from('<HHI',out,pos)
        if chunk_type==0x0102:
            ns,name,attr_start,attr_size,attr_count,*_=struct.unpack_from('<IIHHHHHH',out,pos+16)
            if strs[name]=='manifest':
                for i in range(attr_count):
                    entry=pos+16+attr_start+i*attr_size
                    nm=u32(out,entry+4)
                    if strs[nm]=='versionCode': put32(out,entry+16,VERSION_CODE)
        pos+=chunk_len
    return bytes(out)


def lp(value:bytes)->bytes:
    return struct.pack('<I',len(value))+value

def content_digest(chunks):
    chunk_hashes=[]
    for section in chunks:
        for index in range(0,len(section),1<<20):
            part=section[index:index+(1<<20)]
            chunk_hashes.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(part))+part).digest())
    return hashlib.sha256(b'\x5a'+struct.pack('<I',len(chunk_hashes))+b''.join(chunk_hashes)).digest()

def locate_cd(src):
    e=src.rfind(b'PK\x05\x06')
    assert e>0 and e+22<=len(src)
    assert e+22+u16(src,e+20)==len(src)
    cd_size,cd_start=struct.unpack_from('<II',src,e+12)
    assert cd_size+cd_start==e, (cd_size,cd_start,e)
    assert src[cd_start:cd_start+4]==b'PK\x01\x02'
    return cd_start,e

def add_apk_v2_signature(apkpath:Path, key, cert):
    raw=apkpath.read_bytes(); cd_start,eocd=locate_cd(raw)
    # For digesting, end-of-central-directory points to start of signing block.
    content_hash=content_digest((raw[:cd_start],raw[cd_start:eocd],raw[eocd:]))
    cert_der=cert.public_bytes(Encoding.DER)
    alg=struct.pack('<I',0x0103)  # RSA PKCS#1 SHA-256
    signed_data=lp(lp(alg+lp(content_hash)))+lp(lp(cert_der))+lp(b'')
    signature=key.sign(signed_data,padding.PKCS1v15(),hashes.SHA256())
    pub_der=cert.public_key().public_bytes(Encoding.DER,PublicFormat.SubjectPublicKeyInfo)
    signer=lp(signed_data)+lp(lp(alg+lp(signature)))+lp(pub_der)
    v2_block=lp(lp(signer))
    pair=struct.pack('<Q',4+len(v2_block))+struct.pack('<I',0x7109871a)+v2_block
    block_size=len(pair)+24
    signing_block=struct.pack('<Q',block_size)+pair+struct.pack('<Q',block_size)+b'APK Sig Block 42'
    # Adjust EOCD offset field: it points to real central directory, after signature block.
    eocd_buf=bytearray(raw[eocd:]); put32(eocd_buf,16,cd_start+len(signing_block))
    apkpath.write_bytes(raw[:cd_start]+signing_block+raw[cd_start:eocd]+eocd_buf)

def verify_apk_v2_signature(apkpath:Path):
    """Independent parse: validate signatures, cert, digest, structure and all ZIP entries."""
    data=apkpath.read_bytes(); cd,eo=locate_cd(data)
    assert data[cd-16:cd]==b'APK Sig Block 42'
    signing_size=struct.unpack_from('<Q',data,cd-24)[0]
    block_start=cd-signing_size-8
    assert struct.unpack_from('<Q',data,block_start)[0]==signing_size
    count=0
    def read_lp(blob,at):
        length=u32(blob,at); start=at+4
        return blob[start:start+length],start+length
    at=block_start+8
    while at<cd-24:
        record_size=struct.unpack_from('<Q',data,at)[0]; at+=8
        typ=u32(data,at); record=data[at+4:at+record_size];at+=record_size
        if typ!=0x7109871a: continue
        count+=1
        signer_list,end=read_lp(record,0)
        assert end==len(record)
        signer,end=read_lp(signer_list,0)
        assert end==len(signer_list)
        signed,pos=read_lp(signer,0)
        sigs,pos=read_lp(signer,pos)
        pub,pos=read_lp(signer,pos)
        assert pos==len(signer)
        sigrec,end=read_lp(sigs,0)
        assert end==len(sigs) and u32(sigrec,0)==0x0103
        sig,end=read_lp(sigrec,4)
        assert end==len(sigrec)
        digests,pos=read_lp(signed,0)
        certs,pos=read_lp(signed,pos)
        attrs,pos=read_lp(signed,pos)
        assert pos==len(signed) and attrs==b''
        record_digest,end=read_lp(digests,0)
        assert end==len(digests) and u32(record_digest,0)==0x0103
        stored_digest,end=read_lp(record_digest,4)
        assert end==len(record_digest)
        cert_der,end=read_lp(certs,0)
        assert end==len(certs)
        from cryptography import x509
        cert=x509.load_der_x509_certificate(cert_der)
        if cert.fingerprint(hashes.SHA256()).hex()!=PIN: raise ValueError("Unexpected signing certificate")
        assert pub==cert.public_key().public_bytes(Encoding.DER,PublicFormat.SubjectPublicKeyInfo)
        cert.public_key().verify(sig,signed,padding.PKCS1v15(),hashes.SHA256())
        eocd_buffer=bytearray(data[eo:]); put32(eocd_buffer,16,block_start)
        expected=content_digest((data[:block_start],data[cd:eo],eocd_buffer))
        assert expected==stored_digest
    assert count==1
    # Strict ZIP alignment for resources.arsc and integrity of every compressed entry.
    with zipfile.ZipFile(apkpath) as zipf:
        assert zipf.testzip() is None
        res=zipf.getinfo('resources.arsc')
        with open(apkpath,'rb') as f:
            f.seek(res.header_offset+26); name_len,extra_len=struct.unpack('<HH',f.read(4))
        assert (res.header_offset+30+name_len+extra_len)%4==0
    print('APK Signature Scheme v2: RSA SHA-256 verified; resources.arsc aligned; ZIP valid')
    return True


def main():
    import subprocess
    if KEYSTORE.is_relative_to(HERE): raise SystemExit("Keep the keystore outside the checkout.")
    subprocess.run(['node', 'scripts/stage-web.mjs'], cwd=HERE, check=True)
    key,cert=credentials()
    if PACKAGE!='com.ren.ironstreets.neon440': raise SystemExit('Wrong Android application ID.')
    for f in (HERE/'www').rglob('*'):
        if f.is_symlink() or f.suffix.lower() in ('.p12','.jks','.keystore','.pfx','.key') or 'recovery' in f.name.lower():
            raise SystemExit('Remove private files or symlinks from www/.')
    with zipfile.ZipFile(TEMPLATE) as z:
        manifest=patch_manifest(z.read('AndroidManifest.xml'))
        dex=z.read('classes.dex')
        resources=z.read('resources.arsc')
    assert HTML.exists()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    # Keep this APK as narrow as possible: Android Activity and offline game files.
    unsigned = HERE/'Iron-unsigned.apk'
    with zipfile.ZipFile(unsigned,'w') as out:
        def append(name, contents, compression=zipfile.ZIP_DEFLATED):
            info=zipfile.ZipInfo(name,date_time=(2026,12,5,0,0,0))
            info.compress_type=compression
            info.external_attr=0o644<<16
            out.writestr(info,contents)
        append('AndroidManifest.xml',manifest,zipfile.ZIP_STORED)
        # resources.arsc must have 4-byte aligned DATA for Android targetSDK 30+.
        name='resources.arsc'
        before=out.fp.tell()
        overhead=30+len(name)+4  # local file header + custom extra-field header
        pad=(-(before+overhead))%4
        info=zipfile.ZipInfo(name,date_time=(2026,12,5,0,0,0))
        info.compress_type=zipfile.ZIP_STORED
        info.extra=struct.pack('<HH',0xd935,pad)+b'\0'*pad
        out.writestr(info,resources)
        append('classes.dex',dex,zipfile.ZIP_DEFLATED)
        for path in sorted((HERE/'www').rglob('*')):
            if path.is_file(): append('assets/game/'+path.relative_to(HERE/'www').as_posix(),path.read_bytes(),zipfile.ZIP_STORED if path.suffix==".mp4" else zipfile.ZIP_DEFLATED)
    add_apk_v2_signature(unsigned,key,cert)
    verify_apk_v2_signature(unsigned)
    if VERSION_CODE==440 and hashlib.sha256(unsigned.read_bytes()).hexdigest()!='e0c636e294d3850fd2e831fb32b4464dcdc0199fb1eee08613f3865cf9d3a415':
        raise SystemExit('Version 440 is reserved for the original release. Increase IRON_VERSION_CODE.')
    unsigned.replace(OUTPUT)
    with zipfile.ZipFile(OUTPUT) as z:
        assert z.testzip() is None
        assert z.namelist().count('assets/game/index.html')==1
        assert b'com.ren.ironstreets.neon440'.decode('utf-8').encode('utf-16le') in z.read('AndroidManifest.xml')
        assert z.read('assets/game/index.html')==HTML.read_bytes()
    print('APK saved',OUTPUT,OUTPUT.stat().st_size,'SHA256',hashlib.sha256(OUTPUT.read_bytes()).hexdigest())

if __name__=='__main__': main()
