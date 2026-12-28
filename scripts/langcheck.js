/* Language purity check.
   Arabic text must not carry Latin words that are not a code term, a product
   name or a unit; English text must not carry Arabic at all. */
'use strict';

var ALLOW = new Set(`
fork exec malloc calloc realloc free mmap munmap brk pipe socket bind listen accept
read write open close fsync fdatasync stat lseek dup io_uring epoll select poll
seccomp LSM SELinux AppArmor KASLR ASLR CFI NX canary MESI MOESI
CFS EEVDF MLFQ FIFO LIFO LRU SSTF SCAN CSCAN FCFS SJF SRTF RR POSIX
UEFI BIOS POST TPM SMART RAM ROM SSD HDD NVMe SATA SAS SCSI ATA AHCI PCIe M.2 ATX EPS USB HDMI
GPU NPU TPU SIMT SIMD HBM GDDR SRAM DRAM DDR DDR3 DDR4 DDR5 DIMM SODIMM ECC RDIMM
IOMMU DMA MMIO MSI BAR VFS inode ext4 XFS Btrfs NFS RAID LVM
x86 ARM ARM64 AMD64 RISC-V GCC LLVM clang gcc make cmake ld glibc musl libc ELF
Git SQL JSON XML YAML API URL URI IP MAC ARP DHCP NAT VPN CDN IDS IPS ACL RBAC
systemd init initrd initramfs devtmpfs udev dbus X11 Wayland CUDA OpenCL Vulkan OpenGL
Linux Windows macOS Android iOS Unix BSD Debian Ubuntu Fedora CentOS Rocky Alma openSUSE Arch Alpine RHEL SLES Solaris AIX FreeBSD NetBSD OpenBSD Darwin Red Hat OSTEP xv6 MIT Intel AMD NVIDIA Qualcomm
HTTP HTTPS TLS SSL TCP UDP DNS ICMP QUIC IPv4 IPv6 CIDR VLAN STP OSPF BGP
OAuth JWT CORS CSP HSTS DNSSEC DoH DoT SNI ALPN MTU MSS RTT TTL ACK SYN FIN RST URG PSH
iptables nftables netfilter conntrack WireGuard IPsec AES RSA ECDSA SHA HMAC
PBKDF2 bcrypt Argon2 HSM SecureBoot GRUB KVM Xen QEMU VMware Docker Podman Kubernetes
cgroup overlayfs squashfs tmpfs procfs sysfs eBPF BTF ftrace perf strace ltrace gdb lldb objdump readelf nm
CPU ALU PCB CMOS PCH VRM SPD PSU LED CR2032 EFI GPT MBR
TLB MMU PML4 PDPT PD PTE VPN PFN CR3 RIP RSP RBP RAX RDI RSI RDX
NUMA SMP TSC CPUID AVX SSE FMA BTB RAS
SQLite Postgres PostgreSQL MySQL Redis Kafka gRPC REST GraphQL JVM CLR WASM
vDSO Spectre Meltdown ESXi VirtualBox VT-x AMD-V Landlock NoNewPrivileges Verilog
AVX-512 pseudo-LRU GPUs MSI-X NumPy ExitBootServices bzImage sb-state pcr-sha256
fstack-protector-strong Rust Go System Modified Exclusive Shared Invalid
x86-64 AArch64 seL4 Pid close-on-exec compare-and-swap load-linked store-conditional
fetch-and-add read-copy-update mq-deadline Java fstack-protector-all W^X
SystemCallFilter systemd-run system-service aqu-sz first-fit best-fit C-SCAN
A+ Network+ Security+ RHCSA LPIC list-units os-release nvram efivars mokutil efibootmgr lsblk lspci lsusb dmesg journalctl systemctl ipconfig nslookup tracert netstat ns us ms KB MB GB TB KiB MiB GiB TiB GHz MHz Hz W V mA mm cm km kg
L1 L2 L3 L4 L1D L1I VLAN STP VTP HSRP VRRP GLBP OSPF RIP EIGRP ACL LACP PAgP WLC SSID QoS DSCP CoS LLQ CBWFQ NTP SNMP MIB OID SVI CEF BPDU PVST PVSTP RSTP MSTP DTP VLSM CDP LLDP SMB NFS FTP SMTP HTTP SSH Telnet IOS NVRAM TFTP GRE IPsec IKE PSK WPA3 WPA2 L2CAP
`.trim().split(/\s+/).filter(Boolean).map(function (w) { return w.toUpperCase(); }));

function latinTokens(s) {
  return String(s || '').match(/[A-Za-z][A-Za-z0-9_.+#^\-]*/g) || [];
}
function allowed(tok) {
  var t = tok.replace(/[.,;:)\]"']+$/, '');
  if (/^[A-Za-z]$/.test(t)) return true;                     /* single letter */
  if (/^[A-Z]{1,3}\d{0,3}$/.test(t)) return true;            /* P1, T2, J3 */
  if (/^0x[0-9A-Fa-f]+$/.test(t)) return true;                /* hex */
  if (/^[a-z][a-z0-9_]*$/.test(t)) return true;               /* identifier or command */
  if (/^[A-Z][A-Z0-9_]{1,}$/.test(t)) return true;            /* CONSTANT */
  if (/[._\/()#]/.test(t) && /^[A-Za-z0-9_.\/()#-]+$/.test(t)) return true; /* path, file, call */
  return ALLOW.has(t.toUpperCase());
}
function arabicChars(s) { return /[\u0600-\u06FF]/.test(String(s || '')); }

module.exports = function audit(pairs, problems) {
  pairs.forEach(function (p) {
    var where = p[0], en = p[1], ar = p[2];
    if (!ar) { problems.push(where + ': Arabic text missing'); return; }
    if (!en) { problems.push(where + ': English text missing'); return; }
    if (arabicChars(en)) problems.push(where + ': Arabic inside English text');
    var seen = {};
    latinTokens(ar).forEach(function (w) {
      if (allowed(w) || seen[w]) return;
      seen[w] = 1;
      problems.push(where + ': Latin "' + w + '" inside Arabic text');
    });
  });
};
